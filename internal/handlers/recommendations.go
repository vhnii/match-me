package handlers

import (
	service "match_me/internal/services/recommendations"
	"match_me/internal/util"
	"net/http"
)

func GetRecommendations(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.Recommendations(w, r)

}
