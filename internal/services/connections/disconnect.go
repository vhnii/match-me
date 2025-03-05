package connections

import (
    "match_me/internal/db"
    "github.com/google/uuid"
)

func DisconnectUser(userID, targetUserID uuid.UUID) error {
    query := `
        DELETE FROM connections
        WHERE (user1_id = $1 AND user2_id = $2) OR (user1_id = $2 AND user2_id = $1);`
    _, err := db.DB.Exec(query, userID, targetUserID)
    return err
}
