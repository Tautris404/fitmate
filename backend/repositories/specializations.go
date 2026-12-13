package repositories

import (
	"context"

	"fitmate/backend/models"
	"github.com/jackc/pgx/v5/pgxpool"
)

type SpecializationsRepository struct {
	db *pgxpool.Pool
}

func NewSpecializationsRepository(db *pgxpool.Pool) *SpecializationsRepository {
	return &SpecializationsRepository{db: db}
}

func (r *SpecializationsRepository) GetSpecializations(ctx context.Context) ([]models.Specialization, error) {
	rows, err := r.db.Query(ctx, "SELECT id, name FROM specializations ORDER BY id")
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	specializations := make([]models.Specialization, 0)
	for rows.Next() {
		var specialization models.Specialization
		if err := rows.Scan(&specialization.ID, &specialization.Name); err != nil {
			return nil, err
		}
		specializations = append(specializations, specialization)
	}
	return specializations, rows.Err()
}
