package service

import (
	"database/sql"
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"

	"github.com/gorilla/mux"
)

type UserBioResponse struct {
	ID               string  `json:"id"`
	Interests        string  `json:"interests"`
	Hobbies          string  `json:"hobbies"`
	MusicPreferences string  `json:"musicPreferences"`
	FoodPreferences  string  `json:"foodPreferences"`
	LookingFor       *string `json:"lookingFor"`
}

// Returns user bio (data used to power recommendations)
func GetUserBio(w http.ResponseWriter, r *http.Request) {

	vars := mux.Vars(r)
	userID := vars["id"]

	db := db.GetDB()

	query := `SELECT user_id, interests, hobbies, music_preferences, food_preferences, looking_for FROM USER_PROFILES WHERE user_id = $1;`

	var bio UserBioResponse

	err := db.QueryRow(query, userID).Scan(&bio.ID, &bio.Interests, &bio.Hobbies, &bio.MusicPreferences, &bio.FoodPreferences, &bio.LookingFor)
	if err != nil {
		if err == sql.ErrNoRows {
			util.SendJSONResponse(w, http.StatusNotFound, "User bio found", nil)
		} else {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching user bio", nil)
		}
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"bio": "user bio"})
}
