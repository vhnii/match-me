package service

import (
	"database/sql"
	"fmt"
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"

	"github.com/gorilla/mux"
)

type UserProfileResponse struct {
	ID               string  `json:"id"`
	Username         string  `json:"username"`
	Bio              string  `json:"bio"`
	Location         string  `json:"location"`
	Hobbies          string  `json:"hobbies"`
	Interests        string  `json:"interests"`
	FoodPreferences  string  `json:"food_preferences"`
	MusicPreferences string  `json:"music_preferences"`
	LookingFor       string  `json:"looking_for"`
	ProfilePicture   *string `json:"profile_picture,omitempty"`
	Email            *string `json:"email,omitempty"`
}

// Returns user profile data (about me type information)
func GetUserProfile(w http.ResponseWriter, r *http.Request) {
	var userID string
	vars := mux.Vars(r)
	var email *string // If logged in user then get their email also

	isLoggedInUser := false

	if r.URL.Path == "/me/profile" {
		// Extract userid from cookie using the RetrieveCookie function
		cookie, status, msg := util.RetrieveCookie(r, "userid")
		if status != http.StatusOK {
			util.SendJSONResponse(w, status, msg, nil)
			return
		}

		userID = cookie.Value
		isLoggedInUser = true
	} else {
		id, exists := vars["id"]
		if !exists || id == "" {
			util.SendJSONResponse(w, http.StatusBadRequest, "User ID is required", nil)
			return
		}

		userID = id
	}

	var query string
	if isLoggedInUser {
		query = `SELECT user_id, username, bio, location, hobbies, interests, food_preferences, music_preferences, looking_for, profile_picture, email FROM user_profiles up join users u on up.user_id = u.id WHERE up.user_id = $1;`
	} else {
		query = `SELECT user_id, username, bio, location, hobbies, interests, food_preferences, music_preferences, looking_for, profile_picture FROM user_profiles WHERE user_id = $1;`
	}

	var profile UserProfileResponse

	err := db.DB.QueryRow(query, userID).Scan(&profile.ID, &profile.Username, &profile.Bio, &profile.Location, &profile.Hobbies, &profile.Interests, &profile.FoodPreferences, &profile.MusicPreferences, &profile.LookingFor, &profile.ProfilePicture)

	if isLoggedInUser {
		err = db.DB.QueryRow(query, userID).Scan(&profile.ID, &profile.Username, &profile.Bio, &profile.Location, &profile.Hobbies, &profile.Interests, &profile.FoodPreferences, &profile.MusicPreferences, &profile.LookingFor, &profile.ProfilePicture, &email)
		profile.Email = email
	}

	if err != nil {
		if err == sql.ErrNoRows {
			util.SendJSONResponse(w, http.StatusNotFound, "User info not found", nil)
		} else {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching user info", nil)
			fmt.Println("Error: ", err)
		}
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User profile fetched successfully.", map[string]interface{}{"user": profile})
}
