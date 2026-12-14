package services

import (
	"context"

	"fitmate/backend/models"
	"fitmate/backend/repositories"
)

type MatchesService struct {
	repository *repositories.MatchesRepository
}

func NewMatchesService(repository *repositories.MatchesRepository) *MatchesService {
	return &MatchesService{repository: repository}
}

func (s *MatchesService) GetMatches(ctx context.Context, userID uint) ([]models.Match, error) {
	return s.repository.GetMatches(ctx, userID)
}
