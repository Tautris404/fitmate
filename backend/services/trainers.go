package services

import (
	"context"
	"errors"

	"fitmate/backend/models"
	"fitmate/backend/repositories"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

type TrainersService struct {
	trainersRepository *repositories.TrainersRepository
}

func NewTrainersService(trainersRepository *repositories.TrainersRepository) *TrainersService {
	return &TrainersService{trainersRepository: trainersRepository}
}

// GetTrainerReviews returns the trainer's reviews with the viewer's own reviews first.
func (s *TrainersService) GetTrainerReviews(ctx context.Context, trainerUserID, viewerID uint) ([]models.Review, error) {
	if err := validateReviewTrainerID(trainerUserID); err != nil {
		return nil, err
	}

	reviews, err := s.trainersRepository.GetTrainerReviews(ctx, trainerUserID, viewerID)
	if err != nil {
		return nil, ErrFailedToGetTrainerReviews
	}

	return reviews, nil
}

// LikeTrainer records that an athlete likes a trainer by opening a 'trainer' chat
// between them. Likes cannot be removed, and a second like of the same trainer fails.
func (s *TrainersService) LikeTrainer(ctx context.Context, athleteID, trainerID uint) error {
	if err := validateReviewTrainerID(trainerID); err != nil {
		return err
	}

	err := s.trainersRepository.LikeTrainer(ctx, athleteID, trainerID)
	if err == nil {
		return nil
	}
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrTrainerNotFound
	}
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == "23505" && pgErr.ConstraintName == "unique_chat_users" {
		return ErrTrainerAlreadyLiked
	}
	return ErrFailedToLikeTrainer
}
