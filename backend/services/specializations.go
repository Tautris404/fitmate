package services

import (
	"context"

	"fitmate/backend/models"
	"fitmate/backend/repositories"
)

type SpecializationsService struct {
	repository *repositories.SpecializationsRepository
}

func NewSpecializationsService(repository *repositories.SpecializationsRepository) *SpecializationsService {
	return &SpecializationsService{repository: repository}
}

func (s *SpecializationsService) GetSpecializations(ctx context.Context) ([]models.Specialization, error) {
	return s.repository.GetSpecializations(ctx)
}
