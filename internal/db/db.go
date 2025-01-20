package db

import (
    "database/sql"
    _ "github.com/lib/pq"
    "log"
    "os"
    "github.com/joho/godotenv"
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

    connStr := "host=asusserver.duckdns.org port=9000 user=olavi dbname=users password=" + dbPassword
    DB, err = sql.Open("postgres", connStr)
    if err != nil {
        log.Fatal(err)
    }

    if err = DB.Ping(); err != nil {
        log.Fatal(err)
    }
}