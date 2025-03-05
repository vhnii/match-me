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

func UpdateUserProfile(w http.ResponseWriter, r *http.Request) {

	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}

	userid := cookie.Value

	err := r.ParseMultipartForm(10 << 20) // 10 MB
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Error parsing form data", nil)
		return
	}

	file, handler, err := r.FormFile("profile_picture")
	var filePath string
	if err == nil {
		defer file.Close()

		uploadDir := filepath.Join(".", "uploads")
		if _, err := os.Stat(uploadDir); os.IsNotExist(err) {
			err = os.Mkdir(uploadDir, os.ModePerm)
			if err != nil {
				util.SendJSONResponse(w, http.StatusInternalServerError, "Error creating upload directory", nil)
				return
			}
		}

		filePath = filepath.Join(uploadDir, handler.Filename)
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
	}

	username := r.FormValue("username")
	bio := r.FormValue("bio")
	location := r.FormValue("location")
	hobbies := r.FormValue("hobbies")
	interests := r.FormValue("interests")
	foodPreferences := r.FormValue("foodPreferences")
	musicPreferences := r.FormValue("musicPreferences")
	lookingFor := r.FormValue("lookingFor")
	removeProfilePicture := r.FormValue("remove_profile_picture")

	hobbies = strings.ReplaceAll(hobbies, ",", ", ")
	interests = strings.ReplaceAll(interests, ",", ", ")
	foodPreferences = strings.ReplaceAll(foodPreferences, ",", ", ")
	musicPreferences = strings.ReplaceAll(musicPreferences, ",", ", ")

	query := `UPDATE user_profiles SET username = $1, interests = $2, hobbies = $3, music_preferences = $4, food_preferences = $5, bio = $6, location= $7, looking_for = $8, updated_at = CURRENT_TIMESTAMP`
	args := []interface{}{username, interests, hobbies, musicPreferences, foodPreferences, bio, location, lookingFor}

	if filePath != "" {
		query += `, profile_picture = $9 WHERE user_id = $10`
		args = append(args, filePath, userid)
	} else if removeProfilePicture == "true" {
		query += `, profile_picture = '' WHERE user_id = $9`
		args = append(args, userid)
	} else {
		query += ` WHERE user_id = $9`
		args = append(args, userid)
	}

	_, err = db.DB.Exec(query, args...)
	if err != nil {
		log.Printf("Error updating user profile: %v", err)
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error updating user profile", nil)
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User profile updated successfully.", nil)
}