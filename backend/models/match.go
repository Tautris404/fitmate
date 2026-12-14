package models

import "time"

type MatchPartner struct {
	ID        uint        `json:"id"`
	FirstName string      `json:"first_name"`
	Bio       string      `json:"bio"`
	Role      string      `json:"role"`
	Age       *uint       `json:"age"`
	Images    []UserImage `json:"images"`
}

type Match struct {
	ID        uint         `json:"id"`
	Type      string       `json:"type"`
	CreatedAt time.Time    `json:"created_at"`
	Partner   MatchPartner `json:"partner"`
}
