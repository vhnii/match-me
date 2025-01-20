package handlers

import (
    "encoding/json"
    "match_me/internal/models"
    "match_me/internal/util"
    "match_me/internal/db"
    "net/http"
    "os"
    "golang.org/x/crypto/bcrypt"
    "github.com/dgrijalva/jwt-go"
    "time"
    "database/sql"
    "log"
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
    _, err = db.DB.Exec("INSERT INTO users (email, password) VALUES ($1, $2)", user.Email, user.Password)
    if err != nil {
        log.Printf("Error saving user to database: %v", err)
        util.SendJSONResponse(w, http.StatusInternalServerError, "Error saving user to database", nil)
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
    err = db.DB.QueryRow("SELECT id, email, password FROM users WHERE email = $1", user.Email).Scan(&dbUser.ID, &dbUser.Email, &dbUser.Password)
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
        StandardClaims: jwt.StandardClaims{
            ExpiresAt: expirationTime.Unix(),
        },
    }
    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    tokenString, err := token.SignedString(jwtKey)
    if err != nil {
        util.SendJSONResponse(w, http.StatusInternalServerError, "Error generating token", nil)
        return
    }

    util.SendJSONResponse(w, http.StatusOK, "Login successful", map[string]interface{}{"token": tokenString})
}