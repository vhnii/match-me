package service

import (
	"log"
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"
	"os"
	"path/filepath"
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

	// Parse form data
	err := r.ParseMultipartForm(10 << 20) // 10 MB
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Error parsing form data", nil)
		return
	}

	// Get profile picture file
	file, handler, err := r.FormFile("profile_picture")
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Error retrieving file", nil)
		return
	}
	defer file.Close()

	// Create uploads directory if it doesn't exist
	uploadDir := filepath.Join(".", "uploads")
	if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
		err = os.Mkdir(uploadDir, os.ModePerm)
		if err != nil {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error creating upload directory", nil)
			return
		}
	}

	// Save the file to the server
	filePath := filepath.Join(uploadDir, handler.Filename)
	dst, err := os.Create(filePath)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error saving file", nil)
		return
	}
	defer dst.Close()

	_, err = dst.ReadFrom(file)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error saving file", nil)
		return
	}

	username := r.FormValue("username")
	bio := r.FormValue("bio")
	location := r.FormValue("location")
	hobbies := r.FormValue("hobbies")
	interests := r.FormValue("interests")
	foodPreferences := r.FormValue("foodPreferences")
	musicPreferences := r.FormValue("musicPreferences")
	lookingFor := r.FormValue("lookingFor")

	// Convert comma-separated strings to plain text since table uses TEXT columns
	hobbies = strings.ReplaceAll(hobbies, ",", ", ")
	interests = strings.ReplaceAll(interests, ",", ", ")
	foodPreferences = strings.ReplaceAll(foodPreferences, ",", ", ")
	musicPreferences = strings.ReplaceAll(musicPreferences, ",", ", ")

	// Update the user_profiles table and set updated_at to current time
	query := `UPDATE user_profiles SET username = $1, interests = $2, hobbies = $3, music_preferences = $4, food_preferences = $5, bio = $6, location= $7, looking_for = $8, profile_picture = $9, profile_completed = true, updated_at = CURRENT_TIMESTAMP WHERE user_id = $10`
	_, err = db.DB.Exec(query, username, interests, hobbies, musicPreferences, foodPreferences, bio, location, lookingFor, filePath, userid)
	if err != nil {
		log.Printf("Error updating user profile: %v", err)
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error setting up user profile", nil)
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User profile set up successfully.", nil)
}
