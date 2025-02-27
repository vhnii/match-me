package service

import (
	"database/sql"
	"fmt"
	"match_me/internal/db"
	"match_me/internal/util"

	"net/http"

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
