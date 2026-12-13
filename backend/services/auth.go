package services

import (
	"context"
	"encoding/base64"
	"errors"
	"fitmate/backend/models"
	"fitmate/backend/repositories"
	"fitmate/backend/storage"
	"math"
	"mime/multipart"
	"net/mail"
	"os"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"golang.org/x/crypto/bcrypt"
)

type AuthService struct {
	authRepository *repositories.AuthRepository
	imageStorage   *storage.ImageStorage
}

func NewAuthService(authRepository *repositories.AuthRepository, imageStorage *storage.ImageStorage) *AuthService {
	return &AuthService{
		authRepository: authRepository,
		imageStorage:   imageStorage,
	}
}

func (s *AuthService) Register(
	ctx context.Context,
	registerRequest models.RegisterRequest,
	images []multipart.FileHeader,
) (uint, error) {

	registerRequest.FirstName = strings.TrimSpace(registerRequest.FirstName)
	registerRequest.Email = strings.TrimSpace(registerRequest.Email)

	if registerRequest.TrainerProfile != nil {
		registerRequest.TrainerProfile.Education = strings.TrimSpace(registerRequest.TrainerProfile.Education)
	}

	if len(images) < 1 || len(images) > models.MaxProfileImages {
		return 0, ErrImageCountInvalid
	}

	if err := s.validateRegisterRequest(ctx, registerRequest); err != nil {
		return 0, err
	}

	passwordHash, err := bcrypt.GenerateFromPassword([]byte(registerRequest.Password), bcrypt.DefaultCost)
	if err != nil {
		return 0, ErrPasswordHashFailed
	}

	imageURLs, err := s.imageStorage.SaveUserImages(images)
	if err != nil {
		return 0, err
	}

	userID, err := s.authRepository.CreateUser(ctx, &registerRequest, string(passwordHash), imageURLs)

	if err != nil {
		if !errors.Is(err, repositories.ErrUserCommitUncertain) {
			s.imageStorage.DeleteImages(imageURLs)
		}

		return 0, ErrFailedToCreateUser
	}

	return userID, nil

}

func (s *AuthService) validateRegisterRequest(ctx context.Context, registerRequest models.RegisterRequest) error {
	if err := validateRole(registerRequest.RoleID); err != nil {
		return err
	}

	if err := s.validateEmailForRegister(ctx, registerRequest.Email); err != nil {
		return err
	}
	if err := validatePassword(registerRequest.Password); err != nil {
		return err
	}
	if err := validateFirstName(registerRequest.FirstName); err != nil {
		return err
	}
	if err := validateGender(registerRequest.Gender); err != nil {
		return err
	}
	if err := validateBio(registerRequest.Bio); err != nil {
		return err
	}
	if err := validateGyms(ctx, s.authRepository, registerRequest.GymIDs); err != nil {
		return err
	}
	if err := validatePreferredWorkoutTimes(registerRequest.PreferredWorkoutTimes); err != nil {
		return err
	}

	if registerRequest.RoleID == 1 {
		if err := validateAthleteProfile(registerRequest.AthleteProfile, registerRequest.TrainerProfile); err != nil {
			return err
		}
	} else if registerRequest.RoleID == 2 {
		if err := validateTrainerProfile(ctx, s.authRepository, registerRequest.TrainerProfile, registerRequest.AthleteProfile); err != nil {
			return err
		}
	}

	return nil
}

func validateRole(roleID uint) error {
	if roleID != 1 && roleID != 2 {
		return ErrInvalidRole
	}
	return nil
}
func (s *AuthService) validateEmailForRegister(ctx context.Context, email string) error {
	emailLength := utf8.RuneCountInString(email)
	if emailLength == 0 {
		return ErrEmailEmpty
	}
	if emailLength > 100 {
		return ErrEmailTooLong
	}

	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email {
		return ErrEmailInvalid
	}

	exists, err := s.authRepository.EmailExists(ctx, email)

	if err != nil {
		return ErrEmailFailedCheck
	}
	if exists {
		return ErrEmailExists
	}
	return nil
}

func validatePassword(password string) error {
	if utf8.RuneCountInString(password) < 8 {
		return ErrPasswordNotLongEnough
	}
	return nil
}

func validateFirstName(firstName string) error {
	if firstName == "" {
		return ErrFirstNameEmpty
	}
	if utf8.RuneCountInString(firstName) > 50 {
		return ErrFirstNameTooLong
	}
	return nil
}

func validateGender(gender string) error {
	if utf8.RuneCountInString(gender) == 0 {
		return ErrGenderEmpty
	}

	if gender != "male" && gender != "female" && gender != "other" {
		return ErrGenderInvalid
	}
	return nil
}

func validateBio(bio string) error {
	if utf8.RuneCountInString(bio) > 1000 {
		return ErrBioTooLong
	}
	return nil
}

func checkForDuplicateUintSlice(slice []uint) bool {
	seen := make(map[uint]bool)
	for _, value := range slice {
		if seen[value] {
			return true
		}
		seen[value] = true
	}
	return false
}

func validateGyms(ctx context.Context, authRepository *repositories.AuthRepository, gymIDs []uint) error {
	checkDublicates := checkForDuplicateUintSlice(gymIDs)
	if checkDublicates {
		return ErrGymIDsInvalid
	}

	for _, gymID := range gymIDs {
		exists, err := authRepository.GymExists(ctx, gymID)

		if err != nil {
			return ErrGymIDsFailedCheck
		}
		if !exists {
			return ErrGymIDsInvalid
		}
	}
	return nil
}

func validatePreferredWorkoutTimes(workoutTimes []models.PreferredWorkoutTime) error {
	parsedTimes := make([]models.ParsedPreferredWorkoutTime, 0, len(workoutTimes))

	for _, workoutTime := range workoutTimes {
		parsed, err := parsePreferredWorkoutTime(workoutTime)
		if err != nil {
			return err
		}

		for _, previous := range parsedTimes {
			if previous.DayOfWeek == parsed.DayOfWeek &&
				parsed.StartTime.Before(previous.EndTime) &&
				previous.StartTime.Before(parsed.EndTime) {
				return ErrWorkoutTimesOverlap
			}
		}

		parsedTimes = append(parsedTimes, parsed)
	}
	return nil
}

func parsePreferredWorkoutTime(input models.PreferredWorkoutTime) (models.ParsedPreferredWorkoutTime, error) {
	if input.DayOfWeek < 1 || input.DayOfWeek > 7 {
		return models.ParsedPreferredWorkoutTime{}, ErrWeekdayInvalid
	}

	start, err := time.Parse("15:04", input.StartTime)
	if err != nil {
		return models.ParsedPreferredWorkoutTime{}, ErrStartTimeInvalid
	}

	end, err := time.Parse("15:04", input.EndTime)
	if err != nil {
		return models.ParsedPreferredWorkoutTime{}, ErrEndTimeInvalid
	}
	if !end.After(start) {
		return models.ParsedPreferredWorkoutTime{}, ErrStartTimeAfterEndTime
	}

	return models.ParsedPreferredWorkoutTime{
		DayOfWeek: input.DayOfWeek,
		StartTime: start,
		EndTime:   end,
	}, nil
}

func validateAthleteProfile(athleteProfile *models.AthleteProfile, trainerProfile *models.TrainerProfile) error {
	if athleteProfile == nil {
		return ErrAthleteProfileEmpty
	}
	if trainerProfile != nil {
		return ErrTrainerProfileNotAllowed
	}

	if err := validateAthleteProfileBirthDate(athleteProfile.DateOfBirth); err != nil {
		return err
	}
	if err := validateAthleteHeight(athleteProfile.Height); err != nil {
		return err
	}
	if err := validateAthleteWeight(athleteProfile.Weight); err != nil {
		return err
	}
	if err := validateExperienceYears(athleteProfile.ExperienceYears); err != nil {
		return err
	}
	if err := validatePreferredAgeRange(athleteProfile.MinAge, athleteProfile.MaxAge); err != nil {
		return err
	}
	if err := validatePreferredGender(athleteProfile.PreferredGender); err != nil {
		return err
	}
	if err := validatePreferredExperienceRange(athleteProfile.MinExperience, athleteProfile.MaxExperience); err != nil {
		return err
	}

	return nil
}

func validateExperienceYears(years uint) error {
	if years > math.MaxInt32 {
		return ErrExperienceYearsInvalid
	}
	return nil
}

func validatePreferredAgeRange(minAge, maxAge int) error {
	if minAge < 0 || minAge > 100 || maxAge < 0 || maxAge > 100 || minAge > maxAge {
		return ErrPreferredAgeRangeInvalid
	}
	return nil
}

func validatePreferredGender(gender string) error {
	if gender != "all" && gender != "male" && gender != "female" && gender != "other" {
		return ErrPreferredGenderInvalid
	}
	return nil
}

func validatePreferredExperienceRange(minExperience, maxExperience int) error {
	if minExperience < 0 || minExperience > 100 || maxExperience < 0 || maxExperience > 100 || minExperience > maxExperience {
		return ErrPreferredExperienceRangeInvalid
	}
	return nil
}

func validateAthleteHeight(height float64) error {
	if height < 0.01 || height > 999.99 {
		return ErrHeightInvalid
	}
	return nil
}

func validateAthleteWeight(weight float64) error {
	if weight < 0.01 || weight > 999.99 {
		return ErrWeightInvalid
	}
	return nil
}

func validateAthleteProfileBirthDate(birthDate string) error {
	date, err := time.Parse("2006-01-02", birthDate)
	if err != nil {
		return ErrBirthDateInvalid
	}

	now := time.Now()
	today := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, time.UTC)

	if date.After(today) {
		return ErrBirthDateInvalid
	}

	return nil
}

func validateTrainerProfile(ctx context.Context, authRepository *repositories.AuthRepository, trainerProfile *models.TrainerProfile, athleteProfile *models.AthleteProfile) error {
	if trainerProfile == nil {
		return ErrTrainerProfileEmpty
	}
	if athleteProfile != nil {
		return ErrAthleteProfileNotAllowed
	}

	if err := validateTrainerEducation(trainerProfile.Education); err != nil {
		return err
	}
	if err := validateExperienceYears(trainerProfile.WorkExperienceYears); err != nil {
		return err
	}
	if err := validateTrainerSpecializations(ctx, authRepository, trainerProfile.SpecializationIDs); err != nil {
		return err
	}
	return nil
}

func validateTrainerEducation(education string) error {
	if education == "" {
		return ErrEducationEmpty
	}
	if utf8.RuneCountInString(education) > 255 {
		return ErrEducationTooLong
	}
	return nil
}

func validateTrainerSpecializations(ctx context.Context, authRepository *repositories.AuthRepository, specializationIDs []uint) error {
	checkDublicates := checkForDuplicateUintSlice(specializationIDs)
	if checkDublicates {
		return ErrSpecializationIDsInvalid
	}

	for _, specializationID := range specializationIDs {
		exists, err := authRepository.SpecializationExists(ctx, specializationID)

		if err != nil {
			return ErrSpecializationIDsFailedCheck
		}
		if !exists {
			return ErrSpecializationIDsInvalid
		}
	}

	return nil
}

func (s *AuthService) Login(ctx context.Context, loginRequest *models.LoginRequest) (models.TokenResponse, error) {
	loginRequest.Email = strings.TrimSpace(loginRequest.Email)

	if err := s.validateEmailForLogin(ctx, loginRequest.Email); err != nil {
		return models.TokenResponse{}, err
	}
	if err := validatePassword(loginRequest.Password); err != nil {
		return models.TokenResponse{}, err
	}

	user, err := s.authenticateLoginUser(ctx, loginRequest.Email, loginRequest.Password)
	if err != nil {
		return models.TokenResponse{}, err
	}

	return s.createLoginTokens(ctx, user)
}

func (s *AuthService) authenticateLoginUser(ctx context.Context, email, password string) (models.AuthUser, error) {
	user, err := s.authRepository.GetUserByEmail(ctx, email)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return models.AuthUser{}, ErrInvalidCredentials
		}

		return models.AuthUser{}, ErrLoginFailed
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password))

	if err != nil {
		if errors.Is(err, bcrypt.ErrMismatchedHashAndPassword) {
			return models.AuthUser{}, ErrInvalidCredentials
		}
		return models.AuthUser{}, ErrLoginFailed
	}

	return user, nil
}

func tokenTTLs() (time.Duration, time.Duration, error) {
	accessTTL, err := time.ParseDuration(os.Getenv("ACCESS_TOKEN_TTL"))
	if err != nil || accessTTL <= 0 {
		return 0, 0, ErrTokenGenerationFailed
	}
	refreshTTL, err := time.ParseDuration(os.Getenv("REFRESH_TOKEN_TTL"))
	if err != nil || refreshTTL <= 0 || accessTTL > refreshTTL {
		return 0, 0, ErrTokenGenerationFailed
	}
	return accessTTL, refreshTTL, nil
}

func issueTokens(user models.AuthUser, accessTTL time.Duration, refreshExpiresAt time.Time) (models.TokenResponse, error) {
	accessExpiresAt := time.Now().Add(accessTTL)
	if accessExpiresAt.After(refreshExpiresAt) {
		accessExpiresAt = refreshExpiresAt
	}
	accessToken, err := createAccessToken(user, accessExpiresAt)
	if err != nil {
		return models.TokenResponse{}, err
	}
	refreshToken, err := createRefreshToken()
	if err != nil {
		return models.TokenResponse{}, err
	}
	return models.TokenResponse{
		AccessToken:  accessToken,
		RefreshToken: refreshToken,
	}, nil
}

func (s *AuthService) createLoginTokens(ctx context.Context, user models.AuthUser) (models.TokenResponse, error) {
	accessTTL, refreshTTL, err := tokenTTLs()
	if err != nil {
		return models.TokenResponse{}, err
	}
	refreshExpiresAt := time.Now().Add(refreshTTL)
	result, err := issueTokens(user, accessTTL, refreshExpiresAt)
	if err != nil {
		return models.TokenResponse{}, err
	}
	if err := s.authRepository.CreateRefreshToken(ctx, user.ID, hashRefreshToken(result.RefreshToken), refreshExpiresAt); err != nil {
		return models.TokenResponse{}, ErrLoginFailed
	}
	return result, nil
}

func validateRefreshToken(token string) error {
	data, err := base64.RawURLEncoding.Strict().DecodeString(token)
	if err != nil || len(data) != 32 {
		return ErrInvalidRefreshToken
	}
	return nil
}

func (s *AuthService) Refresh(ctx context.Context, token string) (models.TokenResponse, error) {
	if err := validateRefreshToken(token); err != nil {
		return models.TokenResponse{}, err
	}
	oldHash := hashRefreshToken(token)
	user, expiresAt, err := s.authRepository.GetRefreshToken(ctx, oldHash)
	if errors.Is(err, pgx.ErrNoRows) {
		return models.TokenResponse{}, ErrInvalidRefreshToken
	}
	if err != nil {
		return models.TokenResponse{}, ErrRefreshFailed
	}
	accessTTL, _, err := tokenTTLs()
	if err != nil {
		return models.TokenResponse{}, err
	}
	result, err := issueTokens(user, accessTTL, expiresAt)
	if err != nil {
		return models.TokenResponse{}, err
	}
	if err := s.authRepository.RotateRefreshToken(ctx, oldHash, hashRefreshToken(result.RefreshToken)); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return models.TokenResponse{}, ErrInvalidRefreshToken
		}
		return models.TokenResponse{}, ErrRefreshFailed
	}
	return result, nil
}

func (s *AuthService) Logout(ctx context.Context, token string) error {
	if err := validateRefreshToken(token); err != nil {
		return err
	}
	if err := s.authRepository.DeleteRefreshToken(ctx, hashRefreshToken(token)); err != nil {
		return ErrLogoutFailed
	}
	return nil
}

func (s *AuthService) validateEmailForLogin(ctx context.Context, email string) error {
	emailLength := utf8.RuneCountInString(email)
	if emailLength == 0 {
		return ErrEmailEmpty
	}
	if emailLength > 100 {
		return ErrEmailTooLong
	}

	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email {
		return ErrEmailInvalid
	}
	return nil
}
