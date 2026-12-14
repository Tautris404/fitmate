package repositories

import (
	"context"

	"fitmate/backend/models"
	"github.com/jackc/pgx/v5/pgxpool"
)

type MatchesRepository struct {
	db *pgxpool.Pool
}

func NewMatchesRepository(db *pgxpool.Pool) *MatchesRepository {
	return &MatchesRepository{db: db}
}

func (r *MatchesRepository) GetMatches(ctx context.Context, userID uint) ([]models.Match, error) {
	rows, err := r.db.Query(ctx, `
		SELECT chat.id, chat.type, chat.created_at, partner.id, partner.first_name,
			COALESCE(partner.bio, ''), role.name,
			EXTRACT(YEAR FROM AGE(CURRENT_DATE, profile.date_of_birth))::int,
			COALESCE((
				SELECT jsonb_agg(jsonb_build_object(
					'id', image.id, 'image_url', image.image_url
				) ORDER BY image.id)
				FROM user_images image WHERE image.user_id = partner.id
			), '[]'::jsonb)
		FROM chats chat
		JOIN users partner ON partner.id = CASE
			WHEN chat.user1_id = $1 THEN chat.user2_id ELSE chat.user1_id END
		JOIN roles role ON role.id = partner.role_id
		LEFT JOIN athlete_profiles profile ON profile.user_id = partner.id
		WHERE chat.type IN ('match', 'trainer')
			AND (chat.user1_id = $1 OR chat.user2_id = $1)
		ORDER BY chat.created_at DESC, chat.id DESC`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	matches := make([]models.Match, 0)
	for rows.Next() {
		var match models.Match
		if err := rows.Scan(&match.ID, &match.Type, &match.CreatedAt, &match.Partner.ID,
			&match.Partner.FirstName, &match.Partner.Bio, &match.Partner.Role, &match.Partner.Age,
			&match.Partner.Images); err != nil {
			return nil, err
		}
		matches = append(matches, match)
	}
	return matches, rows.Err()
}
