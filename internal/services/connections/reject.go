package connections

import (
	"match_me/internal/db"

	"github.com/google/uuid"
)

func RejectConnection(userID, targetUserID uuid.UUID) error {
	query := `
		INSERT INTO connection_attempts (user_id, target_user_id, status) 
		VALUES ($1, $2, 'rejected') 
		ON CONFLICT (user_id, target_user_id) 
		DO UPDATE SET status = EXCLUDED.status;`
	_, err := db.DB.Exec(query, userID, targetUserID)
	return err
}
