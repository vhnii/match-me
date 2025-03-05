package handlers

import (
	"encoding/json"
	"match_me/internal/services/connections"
	"match_me/internal/util"
	"net/http"

	"github.com/google/uuid"
)

func GetAllConnections(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than GET then return
	if r.Method != "GET" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}
	userID, err := uuid.Parse(cookie.Value)
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user ID format", nil)
		return
	}

	matches, err := connections.GetConnections(userID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to fetch connections", nil)
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "Connections fetched successfully", map[string]interface{}{"matches": matches})
}

func AcceptUserHandler(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than POST then return
	if r.Method != "POST" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	var req struct {
		TargetUserID uuid.UUID `json:"targetUserID"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request format", nil)
		return
	}

	// Extract userid from cookie using the RetrieveCookie function
	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}

	// Convert userID to UUID
	userID, err := uuid.Parse(cookie.Value)
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user ID format", nil)
		return
	}

	err = connections.AcceptConnection(userID, req.TargetUserID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to process acceptance", map[string]interface{}{"Error": err})
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "Connection accepted successfully", nil)
}

func RejectUserHandler(w http.ResponseWriter, r *http.Request) {

	// If it's any other method than POST then return
	if r.Method != "POST" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	var req struct {
		TargetUserID uuid.UUID `json:"targetUserID"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request format", nil)
		return
	}

	// Extract userid from cookie using the RetrieveCookie function
	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}

	// Convert userID to UUID
	userID, err := uuid.Parse(cookie.Value)
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user ID format", nil)
		return
	}

	err = connections.RejectConnection(userID, req.TargetUserID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to process rejection", map[string]interface{}{"Error": err})
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "Connection rejected successfully", nil)
}

func DisconnectUserHandler(w http.ResponseWriter, r *http.Request) {
    if r.Method != "POST" {
        util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
        return
    }

    var req struct {
        TargetUserID uuid.UUID `json:"targetUserID"`
    }

    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request format", nil)
        return
    }

    cookie, status, msg := util.RetrieveCookie(r, "userid")
    if status != http.StatusOK {
        util.SendJSONResponse(w, status, msg, nil)
        return
    }

    userID, err := uuid.Parse(cookie.Value)
    if err != nil {
        util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user ID format", nil)
        return
    }

    err = connections.DisconnectUser(userID, req.TargetUserID)
    if err != nil {
        util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to process disconnection", map[string]interface{}{"Error": err})
        return
    }

    util.SendJSONResponse(w, http.StatusOK, "User disconnected successfully", nil)
}