import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-regular-svg-icons';
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext.jsx';
import axios from "axios";
import "./Chat.css";


export default function Chat() {
  const [socket, setSocket] = useState(null)
  const [chosenUser, setChosenUser] = useState({id: "", name: ""});
  const [connections, setConnections] = useState([])
  const [sortedConnections, setSortedConnections] = useState([]);
  const [messages, setMessages] = useState({});
  const [unreadMessages, setUnreadMessages] = useState({});
  const [inputValue, setInputValue] = useState("");
  const { user } = useAuth();

  
  useEffect(() => {
    if (!user || !user.id) return;
    let ws;

    const connectWebSocket = () => {
      ws = new WebSocket("ws://localhost:8080/ws");
      
      ws.onopen = () => {
        setSocket(ws);
        console.log("Connected to WebSocket");
      }
      
      ws.onmessage = (event) => {
        const receivedMessage = JSON.parse(event.data);
        const isSentByCurrentUser = receivedMessage.sender === user.id;
        const isChatOpen = chosenUser.id === receivedMessage.sender;
  
        const formattedReceivedMessage = {
          text: receivedMessage.message,
          type: isSentByCurrentUser ? "sent" : "reply",
          timestamp: receivedMessage.created_at ? format(new Date(receivedMessage.created_at), "dd. MMMM yyyy, HH:mm")
          : format(new Date(), "dd. MMMM yyyy, HH:mm") // fallback timestamp,
        }
  
        setMessages((prev) => ({
          ...prev,
          [isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender]: [
            ...(prev[isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender] || []),
            formattedReceivedMessage,
          ],
        }));
  
        if (!isChatOpen) {
          setUnreadMessages((prev) => ({
            ...prev,
            [receivedMessage.sender]: (prev[receivedMessage.sender] || 0) + 1,
          }))
  
        }
      }
  
      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setSocket(null);
        setTimeout(connectWebSocket, 3000);
      }
      
      ws.onerror = (err) => {
        console.error("WebSocket error: ", err);
        ws.close();
      }
    }

    connectWebSocket();

    return () => ws && ws.close();
  }, [user]);


  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/connections`, {withCredentials: true});
        const connectionIds = response.data.data.matches;
        
        if (!connectionIds || connectionIds.length === 0) {
          setConnections([]);
          return;
        }


        // Fetch all the user details (username, avatar)
        const usersReqs = connectionIds.map((id) => {
          return axios.get(`http://localhost:8080/users/${id}`)
        });
        const users = await Promise.all(usersReqs);
        const userList = users.map((res) => {
          const uData = res.data.data.user
          return {
            id: uData.id, 
            name: uData.name,
            profile_picture: uData.profile_picture ? `http://localhost:8080/${uData.profile_picture}`
            : `http://localhost:8080/uploads/avatar_placeholder.svg`
          }
        });
        
        setConnections(userList);

      } catch (err) {
        setConnections([]);
        console.error("Error fetching connections: ", err)
      }
    }


    fetchConnections();

  }, []);

  useEffect(() => {
    if (!chosenUser.id) return;
  
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/messages?recipient_id=${chosenUser.id}`, {
          withCredentials: true,
        });


        // Format message, also determine if message was sent or is reply
        const formattedMessages = response.data?.data?.messages.map((message) => ({
          text: message.message,
          type: message.sender === chosenUser.id ? "reply" : "sent",
          timestamp: message.created_at
          ? format(new Date(message.created_at), "dd. MMMM yyyy, HH:mm")
          : format(new Date(), "dd. MMMM yyyy, HH:mm"), // fallback timestamp
        }))
        
        setMessages((prev) => ({
          ...prev,
          [chosenUser.id]: formattedMessages
        }));
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };
  
    fetchMessages();
  }, [chosenUser]);

  // Sort users with unread messages (move them to top)
  useEffect(() => {
    setSortedConnections([...connections].sort((a, b) => {
      const unreadA = unreadMessages[a.id] || 0;
      const unreadB = unreadMessages[b.id] || 0;
      return unreadB - unreadA;
    }));
  }, [unreadMessages, connections]);


  const handleSendMessage = () => {
    if (inputValue.trim() && socket && chosenUser.id) {

      const messageData = {
        recipient_id: chosenUser.id,
        message: inputValue
      }

      socket.send(JSON.stringify(messageData));

      setMessages((prev) => ({
        ...prev,
        [chosenUser.id]: [...(prev[chosenUser.id] || []), { type: "sent", text: inputValue, timestamp: format(new Date(), "dd. MMMM yyyy, HH:mm") }]
      }));
      setInputValue("");
    }
  };

  const handleSwitchUser = (user) => {
    setChosenUser({id: user.id, name: user.name, profile_picture: user.profile_picture});

    // Mark messages as read
    setUnreadMessages((prev) => ({
      ...prev,
      [user.id]: 0,
    }));
  };
  

  return (
    <div className="wrapper">
      <div className="sidebar">
        <div id="profile">
          { user && (
            <>
              <img id="profile-img" src={user.profile_picture} alt={user.name} />
              <p>{user.name}</p>
            </>
          )}
        </div>
        <hr className="divider" />
        <div className="connected-users-heading">Connected Users</div>
        <div className="contacts">
          <ul>
            {sortedConnections.map((user) => (
              <li key={user.id} data-id={user.id}
              className={`contact ${chosenUser.id === user.id ? "active" : ""}`}
              onClick={() => handleSwitchUser(user)}
              >
                {user.name}

                <span className={`unread-badge ${unreadMessages[user.id] > 0 ? 'visible' : ''}`}>
                  {unreadMessages[user.id] || ""}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="content">
          <div className="contact-profile">
            {chosenUser.id && (
              <>
                <img src={chosenUser.profile_picture} alt={chosenUser.name} />
                <p>{chosenUser.name}</p>
              </>
            )}
          </div>
        <div className="messages">
          <ul>
          {messages[chosenUser.id] && Array.isArray(messages[chosenUser.id]) && messages[chosenUser.id].length > 0 ? (
              messages[chosenUser.id].map((message, index) => (
                <li key={index} className={message.type}>
                  {message.type === "reply" && (
                    <img src={chosenUser.profile_picture} alt={chosenUser.name} />
                  )}
                  <div className="message-content">
                    <span className="message-date">{message.timestamp}</span>
                    <p>{message.text}</p>
                  </div>
                </li>
              ))
            ) : (
              <p className="no-messages">No messages yet</p>
            )}
          </ul>
        </div>
        <div className="message-input">
          <input type="text" placeholder="Write your message..." value={inputValue} onChange={(e) => setInputValue(e.target.value)}/>
          <button type="submit" onClick={handleSendMessage}>
            <FontAwesomeIcon icon={faPaperPlane} />
          </button>
        </div>
      </div>
    </div>
  );
}