package util

import (
	"encoding/json"
	"net/http"
	"time"
)

type JSONResponse struct {
	Status  int         `json:"status"`
	Message string      `json:"message,omitempty"`
	Data    interface{} `json:"data,omitempty"`
}

func SendJSONResponse(w http.ResponseWriter, status int, message string, data interface{}) {
	response := JSONResponse{
		Status:  status,
		Message: message,
		Data:    data,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(response)
}

func SetCookie(w http.ResponseWriter, name string, value string, expiration *time.Time) {
	cookie := &http.Cookie{
		Name:     name,
		Value:    value,
		HttpOnly: true,
	}

	if expiration != nil {
		cookie.Expires = *expiration
	}

	http.SetCookie(w, cookie)
}
