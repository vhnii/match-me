package models

// Models to get data from database

type User struct {
    ID int `json:"id"`
    Email string `json:email`
    Password string `json:"password"`
    }
