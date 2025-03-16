package service

import (
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"
	"strings"

	"github.com/lib/pq"
)

type UserLocation struct {
	ID       string `json:"id"`
	Location string `json:"location"`
}

// Returns given users locations in database
func GetUserLocations(w http.ResponseWriter, r *http.Request) {
	idsParam := r.URL.Query().Get("ids")
	if idsParam == "" {
		util.SendJSONResponse(w, http.StatusBadRequest, "No user IDs provided.", nil)
		return
	}

	userIDs := strings.Split(idsParam, ",")

	rows, err := db.DB.Query("SELECT UP.user_id, L.location FROM LOCATIONS L JOIN user_profiles UP on UP.location = L.location WHERE UP.user_id = ANY($1::uuid[])", pq.Array(userIDs))
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching users locations from database.", map[string]interface{}{"Error": err})
		return
	}

	defer rows.Close()

	var users []UserLocation
	for rows.Next() {
		var user UserLocation
		if err := rows.Scan(&user.ID, &user.Location); err != nil {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error scanning users locations from database.", map[string]interface{}{"Error": err})
			return
		}
		users = append(users, user)
	}

	util.SendJSONResponse(w, http.StatusOK, "Users with locations fetched successfully.", map[string]interface{}{"userLocations": users})
}
