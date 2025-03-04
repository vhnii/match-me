package service

import (
	"database/sql"
	"errors"
	"fmt"
	"match_me/internal/db"
	"match_me/internal/models"
	"match_me/internal/util"

	"net/http"

	"github.com/google/uuid"
	"github.com/gorilla/mux"
)

type UserResponse struct {
	ID             string  `json:"id"`
	Name           string  `json:"name"`
	ProfilePicture *string `json:"profile_picture"`
}

// Returns user's information (name and link to profile picture)
func GetUser(w http.ResponseWriter, r *http.Request) {

	var userID string
	vars := mux.Vars(r)

	if r.URL.Path == "/me" {
		// Extract userid from cookie using the RetrieveCookie function
		cookie, status, msg := util.RetrieveCookie(r, "userid")
		if status != http.StatusOK {
			util.SendJSONResponse(w, status, msg, nil)
			return
		}

		userID = cookie.Value
	} else {
		id, exists := vars["id"]
		if !exists || id == "" {
			util.SendJSONResponse(w, http.StatusBadRequest, "User ID is required", nil)
			return
		}

		userID = id
	}

	query := `
	SELECT u.id, u.name, up.profile_picture FROM users u LEFT JOIN user_profiles up on u.id = up.user_id
	WHERE u.id = $1;`

	var user UserResponse

	err := db.DB.QueryRow(query, userID).Scan(&user.ID, &user.Name, &user.ProfilePicture)
	if err != nil {
		if err == sql.ErrNoRows {
			util.SendJSONResponse(w, http.StatusNotFound, "User not found", nil)
		} else {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching user", nil)
			fmt.Println("Error: ", err)
		}
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"user": user})
}

// GetUserByID fetches a user profile from the database
func GetUserByID(userID uuid.UUID) (models.UserProfile, error) {
	var user models.UserProfile
	query := `SELECT user_id, username, location, interests, hobbies, food_preferences, music_preferences, looking_for FROM user_profiles WHERE user_id = $1`
	err := db.DB.QueryRow(query, userID).Scan(
		&user.UserID, &user.Username, &user.Location, &user.Interests,
		&user.Hobbies, &user.FoodPreferences, &user.MusicPreferences, &user.LookingFor,
	)

	if err == sql.ErrNoRows {
		return user, errors.New("user not found")
	} else if err != nil {
		return user, err
	}

	return user, nil
}

// Fetche all users except the given user
func GetAllUsersExcept(userID uuid.UUID) ([]models.UserProfile, error) {
	var users []models.UserProfile
	query := `SELECT user_id, location, interests, hobbies, food_preferences, music_preferences, looking_for FROM user_profiles WHERE user_id != $1`
	rows, err := db.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var user models.UserProfile
		err := rows.Scan(&user.UserID, &user.Location, &user.Interests, &user.Hobbies, &user.FoodPreferences, &user.MusicPreferences, &user.LookingFor)
		if err != nil {
			return nil, err
		}
		users = append(users, user)
	}

	return users, nil
}

// Get all the users that have been either accepted or rejected (users that shouldn't be shown anymore as recommendations)
// Input UserID who's logged in
func GetProcessedUsers(userID uuid.UUID) (map[uuid.UUID]bool, error) {
	accepted := make(map[uuid.UUID]bool)

	query := `SELECT target_user_id FROM connection_attempts WHERE user_id = $1`

	rows, err := db.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var acceptedUserID uuid.UUID
		if err := rows.Scan(&acceptedUserID); err != nil {
			return nil, err
		}
		accepted[acceptedUserID] = true
	}

	return accepted, nil
}
