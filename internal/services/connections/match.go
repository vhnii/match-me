package connections

import (
	"match_me/internal/db"

	"github.com/google/uuid"
)

// CheckForMatch verifies if both users have accepted each other.
func CheckForMatch(userID, targetUserID uuid.UUID) (bool, error) {
	query := `
		SELECT COUNT(*) FROM connection_attempts 
		WHERE (user_id = $1 AND target_user_id = $2 AND status = 'accepted')
		OR (user_id = $2 AND target_user_id = $1 AND status = 'accepted');`

	var count int
	err := db.DB.QueryRow(query, userID, targetUserID).Scan(&count)
	return count == 2, err
}

// CreateConnection establishes a match when mutual acceptance occurs.
func CreateConnection(user1, user2 uuid.UUID) error {
	query := `
		INSERT INTO connections (user1_id, user2_id) 
		VALUES ($1, $2) 
		ON CONFLICT DO NOTHING;`
	_, err := db.DB.Exec(query, user1, user2)
	return err
}

func GetConnections(userID uuid.UUID) ([]uuid.UUID, error) {
	var userIDs []uuid.UUID
	query := `
        SELECT CASE 
            WHEN c.user1_id = $1 THEN c.user2_id
            ELSE c.user1_id
        END AS connected_user_id
        FROM connections c
        WHERE c.user1_id = $1 OR c.user2_id = $1;`

	rows, err := db.DB.Query(query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var connectedUserID uuid.UUID
		err := rows.Scan(&connectedUserID)
		if err != nil {
			return nil, err
		}
		userIDs = append(userIDs, connectedUserID)
	}

	return userIDs, nil
}
