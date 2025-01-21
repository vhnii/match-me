package main

import (
    "log"
    "match_me/internal/handlers"
    "match_me/internal/db"
    "net/http"
    "github.com/joho/godotenv"
    "github.com/gorilla/mux"
    "github.com/rs/cors"
    "os"
)

func main() {

    db.Init()

    err := godotenv.Load()
    if err != nil {
        log.Fatal("Error loading .env file")
    }

    jwtKey := os.Getenv("JWT_SECRET_KEY")
    if jwtKey == "" {
        log.Fatal("JWT_SECRET_KEY not set in .env file")
    }

    r := mux.NewRouter()

    // API
    r.HandleFunc("/users/{id}", handlers.GetUser).Methods("GET")
    r.HandleFunc("/users/{id}/profile", handlers.GetUserProfile).Methods("GET")
    r.HandleFunc("/users/{id}/bio", handlers.GetUserBio).Methods("GET")

    r.HandleFunc("/me/profile", handlers.GetUserProfile).Methods("GET")
    r.HandleFunc("/me/bio", handlers.GetUserBio).Methods("GET")

    r.HandleFunc("/recommendations", handlers.GetRecommendations).Methods("GET")
    r.HandleFunc("/connections", handlers.GetAllConnections).Methods("GET")

    // Auth
    r.HandleFunc("/register", handlers.RegisterUser).Methods("POST")
    r.HandleFunc("/login", handlers.LoginUser).Methods("POST")

     c := cors.New(cors.Options{
            AllowedOrigins:   []string{"http://localhost:5173"},
            AllowCredentials: true,
        })

    handler := c.Handler(r)
    log.Fatal(http.ListenAndServe(":8080", handler))
}