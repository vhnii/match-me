package handlers

import (
	service "match_me/internal/services/locations"
	"match_me/internal/util"
	"net/http"
)

func GetAllLocations(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.GetAllLocations(w, r)
}

func GetUsersLocations(w http.ResponseWriter, r *http.Request) {
	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.GetUserLocations(w, r)
}
