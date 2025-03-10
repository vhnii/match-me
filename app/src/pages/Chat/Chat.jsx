import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-regular-svg-icons';
import { format } from 'date-fns';
import axios from "axios";
import "./Chat.css";


export default function Chat() {
  const [socket, setSocket] = useState(null)
  const [chosenUser, setChosenUser] = useState({id: "", name: ""});
  // const [userId, setUserId] = useState(null)
  const [connections, setConnections] = useState([])
  const [messages, setMessages] = useState({});
  const [inputValue, setInputValue] = useState("");

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080/ws");

    ws.onopen = () => {
      setSocket(ws);
      console.log("Connected to WebSocket");
    }


    ws.onmessage = (event) => {
      const receivedMessage = JSON.parse(event.data);
      const isSentByChosentUser = receivedMessage.sender === chosenUser.id;

      const formattedReceivedMessage = {
        text: receivedMessage.message,
        type: isSentByChosentUser ? "sent" : "reply",
        timestamp: receivedMessage.created_at ? format(new Date(receivedMessage.created_at), "dd. MMMM yyyy, HH:mm")
        : format(new Date(), "dd. MMMM yyyy, HH:mm") // fallback timestamp,
      }


      setMessages((prev) => ({
        ...prev,
        [isSentByChosentUser ? receivedMessage.recipient_id : receivedMessage.sender]: [
          ...(prev[isSentByChosentUser ? receivedMessage.recipient_id : receivedMessage.sender] || []),
          formattedReceivedMessage,
        ],
      }));
    }

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setSocket(null);
    }
    
    ws.onerror = (err) => {
      console.error("WebSocket error: ", err);
    }

    return () => ws.close();
  }, []);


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
        const userList = users.map((res) => res.data.data.user);
        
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
          type: message.sender === chosenUser.id ? "sent" : "reply",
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


  const handleSendMessage = () => {
    if (inputValue.trim() && socket && chosenUser.id) {

      const messageData = {
        recipient_id: chosenUser.id,
        message: inputValue
      }

      socket.send(JSON.stringify(messageData));

      setMessages((prev) => ({
        ...prev,
        // [currentUser.id]: [...(prev[currentUser.id] || []), { type: "sent", text: inputValue, timestamp: format(new Date(), "dd. MMMM yyyy, HH:mm:ss", { locale: et }) }]
        [chosenUser.id]: [...(prev[chosenUser.id] || []), { type: "sent", text: inputValue, timestamp: format(new Date(), "dd. MMMM yyyy, HH:mm") }]
      }));
      setInputValue("");
    }
  };

  const handleSwitchUser = (user) => {
    setChosenUser({id: user.id, name: user.name});
  };
  

  return (
    <div className="wrapper">
      <div className="sidebar">
        <div id="profile">
          <img id="profile-img" src={`https://i.pravatar.cc/40?u=john`} alt="" />
          <p>John Doe</p>
        </div>
        <hr className="divider" />
        <div className="connected-users-heading">Connected Users</div>
        <div className="contacts">
          <ul>
            {connections.map((user) => (
              <li key={user.id} data-id={user.id}
              className={`contact ${chosenUser.id === user.id ? "active" : ""}`}
              onClick={() => handleSwitchUser(user)}
              >
                {user.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="content">
          <div className="contact-profile">
            <img src={`https://i.pravatar.cc/60?u=${chosenUser.name}`} alt={chosenUser.name} />
            <p>{chosenUser.name}</p>
          </div>
        <div className="messages">
          <ul>
          {messages[chosenUser.id] && Array.isArray(messages[chosenUser.id]) && messages[chosenUser.id].length > 0 ? (
              messages[chosenUser.id].map((message, index) => (
                <li key={index} className={message.type}>
                  {message.type === "reply" && (
                    <img src={`https://i.pravatar.cc/40?u=${chosenUser.id}`} alt={chosenUser.name} />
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