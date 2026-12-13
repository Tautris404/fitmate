package repositories

import (
	"context"

	"fitmate/backend/models"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type TrainersRepository struct {
	db *pgxpool.Pool
}

func NewTrainersRepository(db *pgxpool.Pool) *TrainersRepository {
	return &TrainersRepository{db: db}
}

// GetTrainerReviews lists a trainer's reviews, the viewer's own reviews first, then newest first.
func (r *TrainersRepository) GetTrainerReviews(ctx context.Context, trainerUserID, viewerID uint) ([]models.Review, error) {
	rows, err := r.db.Query(ctx, `
		SELECT r.id, u.first_name, COALESCE(r.comment, ''), r.rating, r.author_id = $2 AS is_mine
		FROM reviews r
		JOIN users u ON u.id = r.author_id
		WHERE r.trainer_user_id = $1
		ORDER BY is_mine DESC, r.created_at DESC, r.id DESC`, trainerUserID, viewerID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	reviews := make([]models.Review, 0)
	for rows.Next() {
		var review models.Review
		if err := rows.Scan(
			&review.ID,
			&review.AuthorName,
			&review.Comment,
			&review.Rating,
			&review.IsMine,
		); err != nil {
			return nil, err
		}
		reviews = append(reviews, review)
	}
	if err := rows.Err(); err != nil {
		return nil, err
	}

	return reviews, nil
}

// LikeTrainer opens a 'trainer' chat between the athlete and the trainer. It returns
// pgx.ErrNoRows when trainerID is not a trainer, and a unique violation on
// unique_chat_users when the two users already have a chat (a repeated like).
func (r *TrainersRepository) LikeTrainer(ctx context.Context, athleteID, trainerID uint) error {
	tag, err := r.db.Exec(ctx, `
		INSERT INTO chats (user1_id, user2_id, type)
		SELECT LEAST($1::int, profile.user_id), GREATEST($1::int, profile.user_id), 'trainer'
		FROM trainer_profiles profile
		WHERE profile.user_id = $2`, athleteID, trainerID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}
