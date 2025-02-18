package models

import (
	"time"

	"github.com/google/uuid"
)

// Models to get data from database

type UserProfile struct {
	UserID           uuid.UUID `json:"user_id"`
	Username         string    `json:"username"`
	Bio              string    `json:"bio"`
	Interests        string    `json:"interests"`
	Hobbies          string    `json:"hobbies"`
	FoodPreferences  string    `json:"foodPreferences"`
	MusicPreferences string    `json:"musicPreferences"`
	ProfilePicture   *string   `json:"profile_picture,omitempty"`
	// LookingFor       *string   `json:"looking_for,omitempty"`
	ProfileCompleted bool      `json:"profile_completed"`
	CreatedAt        time.Time `json:"created_at"`
	UpdatedAt        time.Time `json:"updated_at"`
}
