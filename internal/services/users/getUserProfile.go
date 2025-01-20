package service

import (
	"match_me/internal/util"
	"net/http"
)

// Returns user profile data (about me type information)
func GetUserProfile(w http.ResponseWriter, r *http.Request) {

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"About me": "user about me"})
}
