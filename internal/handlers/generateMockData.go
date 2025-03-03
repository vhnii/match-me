package handlers

import (
	"fmt"
	"match_me/internal/db"
	"match_me/internal/util"
	"math/rand"
	"net/http"
	"strconv"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

var firstNames = []string{
	"Alice", "Bob", "Charlie", "Diana", "Erik",
	"Fiona", "George", "Hannah", "Ian", "Julia",
	"Riona", "Reorge", "Rannah", "Ran", "Rulia",
	"Tiona", "Teorge", "Tannah", "Tan", "Tulia",
	"Siona", "Jeorge", "Sannah", "Jan", "Sulia",
}

var lastNames = []string{
	"Smith", "Johnson", "Williams", "Brown", "Jones",
	"Garcia", "Miller", "Davis", "Rodriguez", "Martinez",
}

var bios = []string{
	"Love to travel and explore new places!",
	"Coffee enthusiast and book lover",
	"Passionate about photography and nature",
	"Tech geek who loves coding",
	"Fitness fanatic and outdoor adventurer",
}

var interests = [][]string{
	{"Reading", "Travel", "Photography"},
	{"Gaming", "Technology", "Movies"},
	{"Sports", "Fitness", "Outdoors"},
	{"Cooking", "Music", "Art"},
	{"Dancing", "Writing", "Fashion"},
}

var locations = []string{
	"Tartu", "Tallinn", "Pärnu", "Rakvere", "Narva",
	"Jõhvi", "Viljandi", "Valga", "Võru",
}

var lookingFor = []string{
	"Friendship", "Relationship", "Casual Dating",
	"Networking", "Chat Buddies",
}

// Function to get random element from array
func randomElement(arr []string) string {
	return arr[rand.Intn(len(arr))]
}

func randomMultipleElements(arr []string, count int) string {
	if len(arr) < count {
		return strings.Join(arr, ",") // Return all elements if there's not enough
	}
	rand.Shuffle(len(arr), func(i, j int) { arr[i], arr[j] = arr[j], arr[i] })
	return strings.Join(arr[:count], ",")
}

// Function to hash password
func hashPassword(password string) (string, error) {
	hashed, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hashed), nil
}

// Function to create a random user
func generateUser() (string, string, string, string, string, string, string, string, string, string, string, string, bool) {
	firstName := randomElement(firstNames)
	lastName := randomElement(lastNames)
	email := fmt.Sprintf("%s.%s%d@example.com", firstName, lastName, rand.Intn(1000))
	password, _ := hashPassword("123")
	birthdate := fmt.Sprintf("%d-%02d-%02d", rand.Intn(2000-1980)+1980, rand.Intn(12)+1, rand.Intn(28)+1)
	gender := []string{"male", "female"}[rand.Intn(2)]
	bio := randomElement(bios)
	location := randomElement(locations)
	lookingForPref := randomElement(lookingFor)

	interestsList := randomMultipleElements(interests[rand.Intn(len(interests))], 2)
	hobbies := randomMultipleElements(interests[rand.Intn(len(interests))], 2)
	foodPreferences := randomElement([]string{"Vegetarian", "Vegan", "Meat-Lover", "Pescatarian"})
	musicPreferences := randomElement([]string{"Pop", "Rock", "Jazz", "Classical", "Indie", "Hip-Hop", "EDM", "Techno", "DnB"})

	profileCompleted := true
	return email, password, firstName, birthdate, gender, bio, location, lookingForPref, interestsList, hobbies, foodPreferences, musicPreferences, profileCompleted
}

// Function to generate and insert users
func GenerateUsersHandler(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query()
	countStr := query.Get("count")
	count, err := strconv.Atoi(countStr)
	if err != nil || count <= 0 {
		count = 10 // Default to 10 users
	} else if count > 150 {
		count = 150 // Set maximum count to 150
	}

	users := make([]map[string]interface{}, count)

	tx, err := db.DB.Begin()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	userStmt, err := tx.Prepare(`INSERT INTO users (email, password, name, birthdate, gender) 
		VALUES ($1, $2, $3, $4, $5) RETURNING id`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer userStmt.Close()

	profileStmt, err := tx.Prepare(`INSERT INTO user_profiles (user_id, username, bio, location, interests, hobbies, food_preferences, music_preferences, looking_for, profile_completed) 
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}
	defer profileStmt.Close()

	for i := 0; i < count; i++ {
		email, password, firstName, birthdate, gender, bio, location, lookingForPref, interestsList, hobbies, foodPreferences, musicPreferences, profileCompleted := generateUser()

		var userID string
		err = userStmt.QueryRow(email, password, firstName, birthdate, gender).Scan(&userID)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		userProfile := map[string]interface{}{
			"id":         userID,
			"email":      email,
			"name":       firstName,
			"birthdate":  birthdate,
			"gender":     gender,
			"bio":        bio,
			"location":   location,
			"lookingFor": lookingForPref,
		}

		_, err = profileStmt.Exec(userID, firstName, bio, location, interestsList, hobbies, foodPreferences, musicPreferences, lookingForPref, profileCompleted)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		users[i] = userProfile
	}

	if err := tx.Commit(); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error generating mock data", map[string]interface{}{"Error": err})
		return
	}

	util.SendJSONResponse(w, http.StatusOK, "Successfully generated mock data.", nil)
}
