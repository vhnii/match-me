package service

import (
	"match_me/internal/util"
	"net/http"
)

// Returns recommendations (max 10, only ids)
func Recommendations(w http.ResponseWriter, r *http.Request) {

	util.SendJSONResponse(w, http.StatusOK, "Posts fetched successfully.", map[string]interface{}{"Recommendations": "List of recommendation ids"})
}
