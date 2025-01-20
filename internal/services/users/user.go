package service

import (
	"match_me/internal/util"
	"net/http"
)

// Returns user's information (name and link to profile picture)
func GetUser(w http.ResponseWriter, r *http.Request) {

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"user": "User information here (name and link to profile)"})
}
