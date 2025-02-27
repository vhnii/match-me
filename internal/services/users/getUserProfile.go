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
	ID       string `json:"id"`
	Username string `json:"username"`
	Bio      string `json:"bio"`
}

// Returns user profile data (about me type information)
func GetUserProfile(w http.ResponseWriter, r *http.Request) {
	var userID string
	vars := mux.Vars(r)

	if r.URL.Path == "/me/profile" {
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

	query := `SELECT user_id, username, bio FROM USER_PROFILES where user_id = $1;`

	var profile UserProfileResponse

	err := db.QueryRow(query, userID).Scan(&profile.ID, &profile.Username, &profile.Bio)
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
