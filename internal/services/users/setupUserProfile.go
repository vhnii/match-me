package service

import (
	"encoding/json"
	"log"
	"match_me/internal/db"
	"match_me/internal/models"
	"match_me/internal/util"
	"net/http"
	"strings"
)

func SetupUserProfile(w http.ResponseWriter, r *http.Request) {

	// Extract userid from cookie using the RetrieveCookie function
	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}

	userid := cookie.Value

	var userProfile models.UserProfile
	if err := json.NewDecoder(r.Body).Decode(&userProfile); err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request payload", nil)
		return
	}

	// Convert comma-separated strings to plain text since table uses TEXT columns
	hobbies := strings.ReplaceAll(userProfile.Hobbies, ",", ", ")
	interests := strings.ReplaceAll(userProfile.Interests, ",", ", ")
	foodPreferences := strings.ReplaceAll(userProfile.FoodPreferences, ",", ", ")
	musicPreferences := strings.ReplaceAll(userProfile.MusicPreferences, ",", ", ")

	// Update the user_profiles table and set updated_at to current time
	query := `UPDATE user_profiles SET interests = $1, hobbies = $2, music_preferences = $3, food_preferences = $4, bio = $5, profile_completed = true, updated_at = CURRENT_TIMESTAMP WHERE user_id = $6`
	_, err := db.DB.Exec(query, interests, hobbies, musicPreferences, foodPreferences, userProfile.Bio, userid)
	if err != nil {
		log.Printf("Error updating user profile: %v", err)
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error setting up user profile", nil)
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User profile set up successfully.", nil)
}
