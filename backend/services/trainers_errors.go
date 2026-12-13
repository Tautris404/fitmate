package services

import "errors"

var (
	ErrFailedToGetTrainerReviews = errors.New("failed to get trainer reviews")
	ErrTrainerAlreadyLiked       = errors.New("trainer already liked")
	ErrFailedToLikeTrainer       = errors.New("failed to like trainer")
)
