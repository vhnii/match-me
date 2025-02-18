package handlers

import (
	service "match_me/internal/services/users"
	"match_me/internal/util"
	"net/http"
)

func GetUserProfile(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.GetUserProfile(w, r)
}

func GetUser(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.GetUser(w, r)
}

func GetUserBio(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.GetUserBio(w, r)
}

func SetupUserProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	service.SetupUserProfile(w,r)
}
