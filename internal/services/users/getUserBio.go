package service

import (
	"database/sql"
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"

	"github.com/gorilla/mux"
)

type UserBioResponse struct {
	ID               string   `json:"id"`
	Interests        []string `json:"interests"`
	Hobbies          []string `json:"hobbies"`
	MusicPreferences []string `json:"musicPreferences"`
	FoodPreferences  []string `json:"foodPreferences"`
	Location         string   `json:"location"`
	LookingFor       *string  `json:"lookingFor"`
}

// Returns user bio (data used to power recommendations)
func GetUserBio(w http.ResponseWriter, r *http.Request) {

	var userID string
	vars := mux.Vars(r)

	if r.URL.Path == "/me/bio" {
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

	db := db.GetDB()

	query := `SELECT user_id, interests, hobbies, music_preferences, food_preferences, location, looking_for FROM USER_PROFILES WHERE user_id = $1;`

	var tmpInterests, tmpHobbies, tmpMusicPref, tmpFoodPref string
	var bio UserBioResponse

	err := db.QueryRow(query, userID).Scan(&bio.ID, &tmpInterests, &tmpHobbies, &tmpMusicPref, &tmpFoodPref, &bio.Location, &bio.LookingFor)
	if err != nil {
		if err == sql.ErrNoRows {
			util.SendJSONResponse(w, http.StatusNotFound, "User bio not found", nil)
		} else {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching user bio", nil)
		}
		return
	}

	bio.Interests = util.SplitAndTrimCommaSeparatedString(tmpInterests)
	bio.Hobbies = util.SplitAndTrimCommaSeparatedString(tmpHobbies)
	bio.MusicPreferences = util.SplitAndTrimCommaSeparatedString(tmpMusicPref)
	bio.FoodPreferences = util.SplitAndTrimCommaSeparatedString(tmpFoodPref)

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"bio": bio})
}
