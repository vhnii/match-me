package models

import "github.com/google/uuid"

// Models to get data from database

type User struct {
	ID        uuid.UUID `json:"id"`
	Email     string    `json:"email"`
	Password  string    `json:"password"`
	Name      string    `json:"name"`
	Birthdate string    `json:"birthdate"`
	Gender    string    `json:"gender"`
}
