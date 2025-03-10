package db

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	"github.com/joho/godotenv"
	_ "github.com/lib/pq"
)

var DB *sql.DB

func Init() {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env file")
	}

	dbPassword := os.Getenv("DB_PASSWORD")
	if dbPassword == "" {
		log.Fatal("DB_PASSWORD not set in .env file")
	}

	// connStr := "host=asusserver.duckdns.org port=9000 user=olavi dbname=users sslmode=disable password=" + dbPassword
	connStr := "host=localhost port=5432 user=postgres dbname=match sslmode=disable password=" + dbPassword
	DB, err = sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal(err)
	}

	if err = DB.Ping(); err != nil {
		log.Fatal(err)
	}
}

// GetDB returns the database connection
func GetDB() *sql.DB {
	return DB
}

func CreateTables() {
	queries := []string{
		`CREATE EXTENSION IF NOT EXISTS "pgcrypto";
		CREATE TABLE IF NOT EXISTS users (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            email TEXT NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            birthdate TEXT NOT NULL,
            gender TEXT NOT NULL
        );`,
		`CREATE TABLE IF NOT EXISTS connections (
			id SERIAL PRIMARY KEY,
			user1_id UUID REFERENCES users(id) ON DELETE CASCADE,
			user2_id UUID REFERENCES users(id) ON DELETE CASCADE,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			UNIQUE (user1_id, user2_id)
		);`,
		`CREATE TABLE IF NOT EXISTS connection_attempts (
			id SERIAL PRIMARY KEY,
			user_id UUID REFERENCES users(id) ON DELETE CASCADE,
			target_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
			status TEXT CHECK (status IN ('accepted', 'rejected')) NOT NULL,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			UNIQUE (user_id, target_user_id)  -- Prevent duplicate swipes
		);`,
		`CREATE TABLE IF NOT EXISTS messages (
            id SERIAL PRIMARY KEY,
            sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
            recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
            message TEXT NOT NULL,
            createdat TIMESTAMP DEFAULT NOW() NOT NULL,
            isread bool NOT NULL DEFAULT FALSE,
			delivered BOOLEAN DEFAULT FALSE

        );`,

		`CREATE TABLE IF NOT EXISTS user_profiles (
			user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
			username TEXT NOT NULL,
			bio TEXT NOT NULL,
			interests TEXT NOT NULL,
			hobbies TEXT NOT NULL,
			music_preferences TEXT NOT NULL,
			food_preferences TEXT NOT NULL,
			profile_picture TEXT,
			location TEXT NOT NULL,
			looking_for TEXT NOT NULL,
			profile_completed BOOLEAN DEFAULT FALSE,
			created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
			updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
		);`,

		`CREATE TABLE IF NOT EXISTS locations (
			loc_id SERIAL PRIMARY KEY,
			location TEXT UNIQUE
		);`,

		`
		INSERT INTO locations (location)
		VALUES
		('Tartu'), ('Tallinn'), ('Pärnu'), ('Rakvere'), ('Narva'),
		('Jõhvi'), ('Viljandi'), ('Valga'), ('Võru')
		ON CONFLICT (location) DO NOTHING;`,
	}

	for _, query := range queries {
		_, err := DB.Exec(query)
		if err != nil {
			log.Fatalf("Error creating table: %v\nQuery: %s", err, query)
		}
	}

	fmt.Println("All tables checked/created successfully")
}
