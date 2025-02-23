package service

import (
	"match_me/internal/db"
	"match_me/internal/util"
	"net/http"
)

type Location struct {
	ID       int    `json:"id"`
	Location string `json:"location"`
}

// Returns all available locations in database
func GetAllLocations(w http.ResponseWriter, r *http.Request) {

	rows, err := db.DB.Query("SELECT * FROM LOCATIONS")
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching locations from database.", nil)
		return
	}

	defer rows.Close()

	var locations []Location
	for rows.Next() {
		var loc Location
		if err := rows.Scan(&loc.ID, &loc.Location); err != nil {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error scanning locations from database.", nil)
			return
		}
		locations = append(locations, loc)
	}

	util.SendJSONResponse(w, http.StatusOK, "Locations fetched successfully.", map[string]interface{}{"locations": locations})
}
