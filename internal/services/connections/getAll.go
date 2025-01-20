package service

import (
	"match_me/internal/util"
	"net/http"
)

// Returns a list of connected profiles (contains only ids and nothing else)
func GetAllConnections(w http.ResponseWriter, r *http.Request) {

	util.SendJSONResponse(w, http.StatusOK, "Posts fetched successfully.", map[string]interface{}{"Connections": "ids of profiles"})
}
