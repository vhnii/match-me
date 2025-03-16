package util

import (
	"encoding/json"
	"match_me/internal/models"
	"net/http"
	"strings"
	"time"
)

type JSONResponse struct {
	Status  int         `json:"status"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
}

func SendJSONResponse(w http.ResponseWriter, status int, message string, data interface{}) {
	response := JSONResponse{
		Status:  status,
		Message: message,
		Data:    data,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(response)
}

func SetCookie(w http.ResponseWriter, name string, value string, expiration *time.Time, httpOnly bool) {

	cookie := &http.Cookie{
		Name:     name,
		Value:    value,
		HttpOnly: httpOnly,
	}

	if expiration != nil {
		cookie.Expires = *expiration
	}

	http.SetCookie(w, cookie)
}

func RetrieveCookie(r *http.Request, name string) (*http.Cookie, int, string) {
	cookie, err := r.Cookie(name)

	if err != nil {
		if err == http.ErrNoCookie {

			// If the cookie is not found, return with an appropriate message
			return nil, http.StatusUnauthorized, "Authorization cookie not found. Log in to proceed."
		}
		// For any other error, return with an internal server error
		return nil, http.StatusInternalServerError, "Error retrieving " + name + " cookie."
	}

	if cookie.Value == "" {
		return nil, http.StatusUnauthorized, "Unauthorized. Log in to proceed."
	}

	return cookie, http.StatusOK, ""
}

func SplitAndTrimCommaSeparatedString(s string) []string {
	if s == "" {
		return []string{}
	}
	parts := strings.Split(s, ",")
	for i, p := range parts {
		parts[i] = strings.TrimSpace(p)
	}
	return parts
}

// calculateMatchScore calculates a match score based on similarity
func CalculateMatchScore(user1, user2 models.UserProfile) float64 {
	var score float64

	// Location - (5%)
	if user1.Location == user2.Location {
		score += 5
	}

	// Interests - (30%)
	score += similarityScore(user1.Interests, user2.Interests) * 30

	// Hobbies - (30%)
	score += similarityScore(user1.Hobbies, user2.Hobbies) * 30

	// FoodPreferences - (5%)
	score += similarityScore(user1.FoodPreferences, user2.FoodPreferences) * 5

	// MusicPreferences - (15%)
	score += similarityScore(user1.MusicPreferences, user2.MusicPreferences) * 15

	// LookingFor - (15%)
	if user1.LookingFor == user2.LookingFor {
		score += 15
	}

	return score
}

// similarityScore calculates similarity between two comma-separated lists
func similarityScore(attr1, attr2 string) float64 {
	set1 := toSet(attr1)
	set2 := toSet(attr2)

	common := 0
	for item := range set1 {
		if set2[item] {
			common++
		}
	}

    if len(set1) == 0 || len(set2) == 0 {
    		return 0
    	}

    return float64(common*2) / float64(len(set1)+len(set2))
}

// toSet converts a comma-separated string into a set of unique elements
func toSet(attr string) map[string]bool {
	items := strings.Split(strings.ToLower(attr), ",")
	set := make(map[string]bool)
	for _, item := range items {
		set[strings.TrimSpace(item)] = true
	}
	return set
}
