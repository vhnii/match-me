package main

import (
	"log"
	"match_me/internal/handlers"
	"net/http"
)

func main() {
	mux := http.NewServeMux()

	// API
	mux.HandleFunc("GET /users/{id}", handlers.GetUser)
	mux.HandleFunc("GET /users/{id}/profile", handlers.GetUserProfile)
	mux.HandleFunc("GET /users/{id}/bio", handlers.GetUserBio)

	mux.HandleFunc("GET /me/profile", handlers.GetUserProfile)
	mux.HandleFunc("GET /me/bio", handlers.GetUserBio)

	mux.HandleFunc("GET /recommendations", handlers.GetRecommendations)
	mux.HandleFunc("GET /connections", handlers.GetAllConnections)

	log.Fatal(http.ListenAndServe(":8080", mux))
}
