package middleware

import (
	"match_me/internal/util"
	"net/http"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
)

var jwtSecret = []byte(os.Getenv("JWT_SECRET_KEY"))

func AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {

		// Retrieve cookie
		tokenCookie, status, msg := util.RetrieveCookie(r, "token")
		if status != http.StatusOK {
			util.SendJSONResponse(w, status, msg, nil)
			return
		}

		tokenStr := tokenCookie.Value

		// Parse and validate the token
		token, err := jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, jwt.ErrSignatureInvalid
			}
			return jwtSecret, nil
		})

		if err != nil {
			util.SendJSONResponse(w, http.StatusUnauthorized, "Invalid token", nil)
			return
		}

		// Check if the token is valid
		claims, ok := token.Claims.(jwt.MapClaims)
		if !ok || !token.Valid {
			util.SendJSONResponse(w, http.StatusUnauthorized, "Unauthorized", nil)
			return
		}

		// Check validity and if token is expired
		exp, ok := claims["exp"].(float64)
		if !ok {
			util.SendJSONResponse(w, http.StatusUnauthorized, "Invalid token claims", nil)
			return
		}

		if time.Now().Unix() > int64(exp) {
			util.SendJSONResponse(w, http.StatusUnauthorized, "Token expired", nil)
			return
		}

		next.ServeHTTP(w, r)
	})
}
