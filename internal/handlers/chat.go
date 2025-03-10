package handlers

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"

	"match_me/internal/db"
	"match_me/internal/util"
	"match_me/internal/websocket"

	ws "github.com/gorilla/websocket"
)

// Upgrader for WebSocket connections
var upgrader = ws.Upgrader{
	ReadBufferSize:  1024,
	WriteBufferSize: 1024,
	CheckOrigin: func(r *http.Request) bool {
		return true
	},
}

// HandleWebSocket upgrades HTTP requests to WebSockets.
func HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	fmt.Println("WebSocket URL:", r.URL.String())
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("WebSocket Upgrade failed:", err)
		return
	}

	// Extract userid from cookie using the RetrieveCookie function
	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}
	userID := cookie.Value

	client := &websocket.Client{
		Conn: conn,
		ID:   userID,
		Send: make(chan []byte),
	}

	websocket.WebSocketHub.Register <- client

	// Deliver offline messages
	go sendUndeliveredMessages(userID, client)

	// Start reading messages
	go readMessages(client)
	go writeMessages(client)
}

// Read messages from the client.
func readMessages(client *websocket.Client) {
	defer func() {
		websocket.WebSocketHub.Unregister <- client
		client.Conn.Close()
	}()

	for {
		_, message, err := client.Conn.ReadMessage()
		if err != nil {
			log.Println("Error reading message:", err)
			break
		}

		// Parse message
		var msg websocket.Message
		if err := json.Unmarshal(message, &msg); err != nil {
			log.Println("Invalid message format:", err)
			continue
		}

		msg.Sender = client.ID

		// Deliver message to recipient
		websocket.WebSocketHub.SendMessage(msg.Sender, msg.Recipient, msg.Message)
	}
}

// Write messages to the client.
func writeMessages(client *websocket.Client) {
	for msg := range client.Send {
		err := client.Conn.WriteMessage(ws.TextMessage, msg)
		if err != nil {
			log.Println("Error writing message:", err)
			break
		}
	}
}

// Fetch and send undelivered messages from the database
func sendUndeliveredMessages(userID string, client *websocket.Client) {
	dbConn := db.GetDB()
	rows, err := dbConn.Query("SELECT sender_id, message, createdat FROM messages WHERE recipient_id = $1 AND delivered = FALSE", userID)
	if err != nil {
		log.Println("Error fetching undelivered messages:", err)
		return
	}
	defer rows.Close()

	for rows.Next() {
		var senderID, message string
		if err := rows.Scan(&senderID, &message); err != nil {
			log.Println("Error scanning message:", err)
			continue
		}

		// Send message to client
		newMessage := websocket.Message{Sender: senderID, Recipient: userID, Message: message}
		jsonMessage, _ := json.Marshal(newMessage)
		client.Send <- jsonMessage
	}

	// Mark messages as delivered
	_, err = dbConn.Exec("UPDATE messages SET delivered = TRUE WHERE recipient_id = $1", userID)
	if err != nil {
		log.Println("Failed to mark messages as delivered:", err)
	}
}

func GetMessages(w http.ResponseWriter, r *http.Request) {
	// Extract user ID from the cookie
	cookie, status, msg := util.RetrieveCookie(r, "userid")
	if status != http.StatusOK {
		util.SendJSONResponse(w, status, msg, nil)
		return
	}
	userID := cookie.Value

	// Get recipient ID from request
	recipientID := r.URL.Query().Get("recipient_id")
	if recipientID == "" {
		util.SendJSONResponse(w, http.StatusBadRequest, "Missing recipient_id", nil)
		return
	}

	// Fetch messages between the two users
	rows, err := db.DB.Query(`
		SELECT sender_id, recipient_id, message, createdat FROM messages 
		WHERE (sender_id = $1 AND recipient_id = $2) OR (sender_id = $2 AND recipient_id = $1) 
		ORDER BY createdat ASC`, userID, recipientID)
	if err != nil {
		util.SendJSONResponse(w, http.StatusInternalServerError, "Failed to fetch messages", nil)
		return
	}
	defer rows.Close()

	var messages []websocket.Message
	for rows.Next() {
		var senderID, recipientID, text, createdAt string
		if err := rows.Scan(&senderID, &recipientID, &text, &createdAt); err != nil {
			log.Println("Error scanning message:", err)
			continue
		}
		messages = append(messages, websocket.Message{Sender: senderID, Recipient: recipientID, Message: text, CreatedAt: createdAt})
	}

	// Send messages as JSON
	util.SendJSONResponse(w, http.StatusOK, "Messages fetched successfully", map[string]interface{}{"messages": messages})
}
