package util

import (
	"encoding/json"
	"net/http"
	"strings"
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

func SetCookie(w http.ResponseWriter, name string, value string, expiration *time.Time, httpOnly bool) {

	cookie := &http.Cookie{
		Name:     name,
		Value:    value,
		HttpOnly: httpOnly,
	}

	if expiration != nil {
		cookie.Expires = *expiration
	}

	http.SetCookie(w, cookie)
}

func RetrieveCookie(r *http.Request, name string) (*http.Cookie, int, string) {
	cookie, err := r.Cookie(name)

	if err != nil {
		if err == http.ErrNoCookie {

			// If the cookie is not found, return with an appropriate message
			return nil, http.StatusUnauthorized, "Authorization cookie not found. Log in to proceed."
		}
		// For any other error, return with an internal server error
		return nil, http.StatusInternalServerError, "Error retrieving " + name + " cookie."
	}

	if cookie.Value == "" {
		return nil, http.StatusUnauthorized, "Unauthorized. Log in to proceed."
	}

	return cookie, http.StatusOK, ""
}

func SplitAndTrimCommaSeparatedString(s string) []string {
	if s == "" {
		return []string{}
	}
	parts := strings.Split(s, ",")
	for i, p := range parts {
		parts[i] = strings.TrimSpace(p)
	}
	return parts
}
