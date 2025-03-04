// package service
package connections

import (
	"match_me/internal/db"

	"github.com/google/uuid"
)

// AcceptUser stores an acceptance and checks for a mutual match.
func AcceptConnection(userID, targetUserID uuid.UUID) error {
	query := `
		INSERT INTO connection_attempts (user_id, target_user_id, status) 
		VALUES ($1, $2, 'accepted') 
		ON CONFLICT (user_id, target_user_id) 
		DO UPDATE SET status = EXCLUDED.status;`
	_, err := db.DB.Exec(query, userID, targetUserID)
	if err != nil {
		return err
	}

	// Check for mutual acceptance
	match, err := CheckForMatch(userID, targetUserID)
	if err != nil {
		return err
	}

	// If match found, create a connection
	if match {
		return CreateConnection(userID, targetUserID)
	}

	return nil
}

// func AcceptConnection(w http.ResponseWriter, r *http.Request) {
// 	var reqData struct {
// 		AcceptedUserID string `json:"user_id"`
// 	}

// 	// Extract userid from cookie using the RetrieveCookie function
// 	cookie, status, msg := util.RetrieveCookie(r, "userid")
// 	if status != http.StatusOK {
// 		util.SendJSONResponse(w, status, msg, nil)
// 		return
// 	}

// 	// Convert userID to UUID
// 	userID, err := uuid.Parse(cookie.Value)
// 	if err != nil {
// 		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user ID format", nil)
// 		return
// 	}

// 	if err = json.NewDecoder(r.Body).Decode(&reqData); err != nil || reqData.AcceptedUserID == "" {
// 		util.SendJSONResponse(w, http.StatusBadRequest, "Missing user_id", nil)
// 		return
// 	}

// 	// Convert acceptedUserID to UUID
// 	acceptedUserID, err := uuid.Parse(reqData.AcceptedUserID)
// 	if err != nil {
// 		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid user_id format", nil)
// 		return
// 	}

// 	query := `
// 		UPDATE connections SET status = 'accepted', updated_at = NOW()
// 		WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1);`

// 	_, err = db.DB.Exec(query, userID, acceptedUserID)
// 	if err != nil {
// 		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to update connection status", nil)
// 		return
// 	}

// 	util.SendJSONResponse(w, http.StatusOK, "Connection accepted successfully", nil)
// }
