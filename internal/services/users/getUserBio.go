package service

import (
	"match_me/internal/util"
	"net/http"
)

// Returns user bio (data used to power recommendations)
func GetUserBio(w http.ResponseWriter, r *http.Request) {

	util.SendJSONResponse(w, http.StatusOK, "User fetched successfully.", map[string]interface{}{"bio": "user bio"})
}
