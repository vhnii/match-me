package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"match_me/internal/db"
	"match_me/internal/models"
	"match_me/internal/util"
	"net/http"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

var jwtKey = []byte(os.Getenv("JWT_SECRET_KEY"))

func RegisterUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	var user models.User
	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request payload", nil)
		return
	}

	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error hashing password", nil)
		return
	}
	user.Password = string(hashedPassword)

	// Save user to the database
	err = db.DB.QueryRow("INSERT INTO users (name, birthdate, gender, email, password) VALUES ($1, $2, $3, $4, $5) RETURNING id", user.Name, user.Birthdate, user.Gender, user.Email, user.Password).Scan(&user.ID)
	if err != nil {
		log.Printf("Error saving user to database: %v", err)
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error saving user to database", nil)
		return
	}

	// Create entry to user_profile table in database
	_, err = db.DB.Exec(
		"INSERT INTO user_profiles (user_id, username, bio, interests, hobbies, music_preferences, food_preferences, location, looking_for, profile_completed) VALUES ($1, '', '', '', '', '', '', '', '', false)",
		user.ID,
	)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error creating user profile.", map[string]interface{}{"Error": err})
		return
	}

	util.SendJSONResponse(w, http.StatusCreated, "User registered successfully", nil)
}

func LoginUser(w http.ResponseWriter, r *http.Request) {
	if r.Method != "POST" {
		util.SendJSONResponse(w, http.StatusMethodNotAllowed, "Method not allowed", nil)
		return
	}

	var user models.User
	err := json.NewDecoder(r.Body).Decode(&user)
	if err != nil {
		util.SendJSONResponse(w, http.StatusBadRequest, "Invalid request payload", nil)
		return
	}

	var dbUser models.User
	var profileCompleted bool
	err = db.DB.QueryRow("SELECT u.id, u.email, u.password, up.profile_completed FROM users u LEFT JOIN user_profiles up ON u.id = up.user_id WHERE email = $1", user.Email).Scan(&dbUser.ID, &dbUser.Email, &dbUser.Password, &profileCompleted)
	if err != nil {
		if err == sql.ErrNoRows {
			util.SendJSONResponse(w, http.StatusUnauthorized, "Invalid email or password", nil)
		} else {
			util.SendJSONResponse(w, http.StatusInternalServerError, "Error fetching user from database", nil)
		}
		return
	}

	err = bcrypt.CompareHashAndPassword([]byte(dbUser.Password), []byte(user.Password))
	if err != nil {
		util.SendJSONResponse(w, http.StatusUnauthorized, "Invalid email or password", nil)
		return
	}

	// Generate JWT token
	expirationTime := time.Now().Add(24 * time.Hour)
	claims := &models.Claims{
		Email: user.Email,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(expirationTime),
		},
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString(jwtKey)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Error generating token", nil)
		return
	}

	util.SetCookie(w, "token", tokenString, &expirationTime, true)
	util.SetCookie(w, "userid", dbUser.ID.String(), &expirationTime, false)

	util.SendJSONResponse(w, http.StatusOK, "Login successful", map[string]interface{}{"id": dbUser.ID.String(), "profileCompleted": profileCompleted})
}

func LogoutUser(w http.ResponseWriter, r *http.Request) {
    util.SetCookie(w, "token", "", nil, true)
    util.SetCookie(w, "userid", "", nil, false)
    util.SendJSONResponse(w, http.StatusOK, "Logout successful", nil)
}