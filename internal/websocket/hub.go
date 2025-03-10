package websocket

import (
	"encoding/json"
	"fmt"
	"log"
	"sync"

	"match_me/internal/db"

	"github.com/gorilla/websocket"
)

// Client represents a WebSocket connection.
type Client struct {
	Conn *websocket.Conn
	ID   string
	Send chan []byte
}

// Manager handles WebSocket connections.
type Hub struct {
	Clients    map[string]*Client // Store clients by their user ID
	Broadcast  chan []byte
	Register   chan *Client
	Unregister chan *Client
	mu         sync.Mutex
}

// Message represents a chat message
type Message struct {
	Sender    string `json:"sender"`
	Recipient string `json:"recipient_id"`
	Message   string `json:"message"`
	CreatedAt string `json:"created_at"`
}

var WebSocketHub = Hub{
	Clients:    make(map[string]*Client),
	Broadcast:  make(chan []byte),
	Register:   make(chan *Client),
	Unregister: make(chan *Client),
}

// Start the WebSocket manager to listen for new connections and messages.
func (m *Hub) Start() {
	for {
		select {
		case client := <-m.Register:
			m.mu.Lock()
			m.Clients[client.ID] = client
			m.mu.Unlock()
			log.Println("New WebSocket connection added")

		case client := <-m.Unregister:
			m.mu.Lock()
			if _, ok := m.Clients[client.ID]; ok {
				delete(m.Clients, client.ID)
				close(client.Send)
			}
			m.mu.Unlock()
			log.Println("WebSocket connection removed")

		case message := <-m.Broadcast:
			m.mu.Lock()
			for _, client := range m.Clients {
				select {
				case client.Send <- message:
				default:
					close(client.Send)
					delete(m.Clients, client.ID)
				}
			}
			m.mu.Unlock()
		}
	}
}

func (m *Hub) SendMessage(fromUserID, toUserID, message string) {
	m.mu.Lock()
	recipient, exists := m.Clients[toUserID]
	defer m.mu.Unlock()

	// Save message to the database
	messageID, createdAt, err := saveMessageToDB(fromUserID, toUserID, message)
	if err != nil {
		log.Println("Failed to save message to database:", err)
		return
	}

	fmt.Println("CreatedAt: ", createdAt)

	msg := Message{
		Sender:    fromUserID,
		Recipient: toUserID,
		Message:   message,
		CreatedAt: createdAt,
	}

	jsonMessage, _ := json.Marshal(msg)

	if exists {
		select {
		case recipient.Send <- jsonMessage:
			log.Printf("Message sent from %s to user %s", fromUserID, toUserID)

			// Change message to be delivered
			err := updateMessageToDelivered(messageID)
			if err != nil {
				log.Println("Failed to mark message as delivered:", err)
			}
		default:
			log.Printf("Failed to send message to %s, queueing it", toUserID)
			close(recipient.Send)
			m.mu.Lock()
			delete(m.Clients, toUserID)
			m.mu.Unlock()
		}
	}
}

// Save message to the database
func saveMessageToDB(senderID, recipientID, text string) (int, string, error) {
	var messageID int
	var createdAt string

	err := db.DB.QueryRow(
		"INSERT INTO messages (sender_id, recipient_id, message, createdat, isread, delivered) VALUES ($1, $2, $3, NOW(), FALSE, FALSE) RETURNING id, createdat",
		senderID, recipientID, text,
	).Scan(&messageID, &createdAt)

	if err != nil {
		return 0, "", nil
	}

	return messageID, createdAt, nil
}

func updateMessageToDelivered(messageID int) error {
	_, err := db.DB.Exec("UPDATE messages SET delivered = TRUE WHERE ID = $1", messageID)
	return err
}
