package main

import (
	"log"
	"match_me/internal/db"
	"match_me/internal/handlers"
	service "match_me/internal/services/users"
	"match_me/internal/websocket"
	"net/http"
	"os"

	"github.com/gorilla/mux"
	"github.com/joho/godotenv"
	"github.com/rs/cors"
)

func main() {

	db.Init()
	db.CreateTables()

	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	jwtKey := os.Getenv("JWT_SECRET_KEY")
	if jwtKey == "" {
		log.Fatal("JWT_SECRET_KEY not set in .env file")
	}

	r := mux.NewRouter()

	r.PathPrefix("/uploads/").Handler(http.StripPrefix("/uploads/", http.FileServer(http.Dir("./uploads"))))

	// API
	r.HandleFunc("/users/locations", handlers.GetUsersLocations).Methods("GET")
	r.HandleFunc("/users/{id}", handlers.GetUser).Methods("GET")
	r.HandleFunc("/users/{id}/profile", handlers.GetUserProfile).Methods("GET")
	r.HandleFunc("/users/{id}/bio", handlers.GetUserBio).Methods("GET")

	r.HandleFunc("/me", handlers.GetUser).Methods("GET")
	r.HandleFunc("/me/profile", handlers.GetUserProfile).Methods("GET")
	r.HandleFunc("/me/bio", handlers.GetUserBio).Methods("GET")
	r.HandleFunc("/setup-profile", handlers.SetupUserProfile).Methods("POST")
	r.HandleFunc("/update-profile", service.UpdateUserProfile).Methods("POST")

	r.HandleFunc("/recommendations", handlers.GetRecommendations).Methods("GET") // max 10 recommendations, only id and nothing else
	r.HandleFunc("/connections", handlers.GetAllConnections).Methods("GET")      // returns list of connected profiles
	r.HandleFunc("/connections/accept", handlers.AcceptUserHandler).Methods("POST")
	r.HandleFunc("/connections/reject", handlers.RejectUserHandler).Methods("POST")
	r.HandleFunc("/connections/disconnect", handlers.DisconnectUserHandler).Methods("POST")
	r.HandleFunc("/locations", handlers.GetAllLocations).Methods("GET")

	// Auth
	r.HandleFunc("/register", handlers.RegisterUser).Methods("POST")
	r.HandleFunc("/login", handlers.LoginUser).Methods("POST")
	r.HandleFunc("/logout", handlers.LogoutUser).Methods("POST")
	// Messages
	r.HandleFunc("/messages", handlers.GetMessages).Methods("GET")

	// Auth
	r.HandleFunc("/register", handlers.RegisterUser).Methods("POST")
	r.HandleFunc("/login", handlers.LoginUser).Methods("POST")

	// Mock Data
	r.HandleFunc("/generate-users", handlers.GenerateUsersHandler)

	// Websockets
	hub := websocket.WebSocketHub
	go hub.Start()
	r.HandleFunc("/ws", handlers.HandleWebSocket)

	c := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:5173"},
		AllowCredentials: true,
	})

	handler := c.Handler(r)
	log.Fatal(http.ListenAndServe(":8080", handler))
}
