package service

import (
	"fmt"
	"match_me/internal/models"
	service "match_me/internal/services/users"
	"match_me/internal/util"
	"net/http"
	"os"
	"sort"
	"strconv"
	"time"

	"github.com/google/uuid"
)

type UserRecommendation struct {
	User      models.UserProfile
	Score     float64
	Timestamp time.Time
}

// Get the 'MINIMUM_SCORE_THRESHOLD' from .env variables or default to 25.0
var MINIMUM_SCORE_THRESHOLD = func() float64 {
	if v, err := strconv.ParseFloat(os.Getenv("MINIMUM_SCORE_THRESHOLD"), 64); err == nil {
		return v
	}
	return 25.0
}()

// Returns recommendations (max 10, only ids)
func Recommendations(w http.ResponseWriter, r *http.Request) {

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

	// Fetch user profile
	currentUser, err := service.GetUserByID(userID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusNotFound, "User is not found", map[string]interface{}{"Error": err})
		return
	}

	// Fetch all users except logged in user
	allUsers, err := service.GetAllUsersExcept(userID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to fetch users", nil)
		return
	}

	// Fetch accepted users
	processedUsers, err := service.GetProcessedUsers(userID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to fetch accepted users", map[string]interface{}{"Error": err})
		return
	}

	// Generate recommendations
	recommendedUsers := GetPotentialRecommendations(currentUser, allUsers, processedUsers)

	var userIDs []uuid.UUID
	for _, user := range recommendedUsers {
		userIDs = append(userIDs, user.User.UserID)
	}

	util.SendJSONResponse(w, http.StatusOK, "Recommendations fetched successfully.", map[string]interface{}{"recommendations": userIDs})
}

// GetRecommendations generates recommendations based on user profile
func GetPotentialRecommendations(currentUser models.UserProfile, allUsers []models.UserProfile, rejected map[uuid.UUID]bool) []UserRecommendation {
	var recommendations []UserRecommendation

	for _, candidate := range allUsers {
		// Skip rejected users and self
		if candidate.UserID == currentUser.UserID || rejected[candidate.UserID] {
			continue
		}

		// Calculate match score
		score := util.CalculateMatchScore(currentUser, candidate)
		if score > MINIMUM_SCORE_THRESHOLD {
			recommendations = append(recommendations, UserRecommendation{User: candidate, Score: score, Timestamp: time.Now()})
		} else {
			fmt.Printf("Skipping %s - Score too low: %f\n", candidate.UserID, score)
		}
	}

	// Sort recommendations by score (highest first)
	sort.Slice(recommendations, func(i, j int) bool {
		return recommendations[i].Score > recommendations[j].Score
	})

	// Return up to 10 recommendations
	if len(recommendations) > 10 {
		return recommendations[:10]
	}
	return recommendations
}
