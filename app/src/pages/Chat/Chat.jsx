import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from 'react-router-dom';
import axios from "axios";
import { format } from 'date-fns';
import { useAuth } from '../../context/AuthContext.jsx';
import "./Chat.css";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faPaperPlane} from "@fortawesome/free-solid-svg-icons";

export default function Chat() {
  const [socket, setSocket] = useState(null);
  const [chosenUser, setChosenUser] = useState({id: "", name: ""});
  const [connections, setConnections] = useState([]);
  const [messages, setMessages] = useState({});
  const [inputValue, setInputValue] = useState("");
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  
  
  // Get the userID from params (when redirected from profile page)
  const userIdFromURL = new URLSearchParams(useLocation().search).get("userId");


  useEffect(() => {
    if (!user || !user.id) return;
    let ws;

    const connectWebSocket = () => {
      ws = new WebSocket("ws://localhost:8080/ws");
      ws.onopen = () => {
        setSocket(ws);
        console.log("Connected to WebSocket");
      };
      ws.onmessage = (event) => {
        const receivedMessage = JSON.parse(event.data);
        const isSentByCurrentUser = receivedMessage.sender === user.id;
        const formattedReceivedMessage = {
          text: receivedMessage.message,
          type: isSentByCurrentUser ? "sent" : "reply",
          timestamp: receivedMessage.created_at ? format(new Date(receivedMessage.created_at), "dd. MMMM yyyy, HH:mm")
              : format(new Date(), "dd. MMMM yyyy, HH:mm")
        };
        setMessages((prev) => ({
          ...prev,
          [isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender]: [
            ...(prev[isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender] || []),
            formattedReceivedMessage,
          ],
        }));
      };
      ws.onclose = () => {
        console.log("WebSocket disconnected");
        setSocket(null);
        setTimeout(connectWebSocket, 3000);
      };
      ws.onerror = (err) => {
        console.error("WebSocket error: ", err);
        ws.close();
      };
    };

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

        const usersReqs = connectionIds.map((id) => {
          return axios.get(`http://localhost:8080/users/${id}`, {withCredentials: true});
        });

        const users = await Promise.all(usersReqs);
        const userList = users.map((res) => {
          const uData = res.data.data.user;
          return {
            id: uData.id, 
            name: uData.name,
            profile_picture: uData.profile_picture ? `http://localhost:8080/${uData.profile_picture}`
            : `http://localhost:8080/uploads/avatar_placeholder.svg`
          }
        });
        
        setConnections(userList);

        // If there is userId given as url parameter then open the chat automatically.
        if (userIdFromURL) {
          const user = userList.find(user => user.id === userIdFromURL);
          if (user) setChosenUser(user);
        }

      } catch (err) {
        setConnections([]);
        console.error("Error fetching connections: ", err);
      }
    };

    fetchConnections();

  }, []);

  useEffect(() => {
    if (!chosenUser.id) return;
  
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`http://localhost:8080/messages?recipient_id=${chosenUser.id}&page=${page}&limit=20`, {
          withCredentials: true,
        });

        const formattedMessages = response.data?.data?.messages.map((message) => ({
          text: message.message,
          type: message.sender === chosenUser.id ? "reply" : "sent",
          timestamp: message.created_at
              ? format(new Date(message.created_at), "dd. MMMM yyyy, HH:mm")
              : format(new Date(), "dd. MMMM yyyy, HH:mm"),
        }));
        setMessages((prev) => ({
          ...prev,
          [chosenUser.id]: page === 1 ? formattedMessages : [...formattedMessages, ...(prev[chosenUser.id] || [])]
        }));

        if (formattedMessages.length < 20) {
          setHasMore(false);
        }

      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    };
    fetchMessages();
  }, [chosenUser, page]);

  const handleSendMessage = () => {
    if (inputValue.trim() && socket && chosenUser.id) {
      const messageData = {
        recipient_id: chosenUser.id,
        message: inputValue
      };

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
    setPage(1);
    setHasMore(true);
  };
  const handleScroll = (e) => {
    if (e.target.scrollTop === 0 && hasMore) {
      setPage((prevPage) => prevPage + 1);
    }
  };

  return (
      <div className="wrapper">
        <div className="sidebar">
          <div id="profile">
            {user && (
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
            {chosenUser.id && (
              <>
                <img src={chosenUser.profile_picture} alt={chosenUser.name} />
                <p>{chosenUser.name}</p>
                <button type="button" className="btn visit-profile" onClick={() => navigate(`/profile/${chosenUser.id}`)}>Go to Profile</button>
              </>
            )}
          </div>
          <div className="messages" onScroll={handleScroll}>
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
            <div ref={messagesEndRef} />
          </div>
          <div className="message-input">
            <input type="text" placeholder="Write your message..." value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
            <button type="submit" onClick={handleSendMessage}>
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </div>
        </div>
      </div>
  );
}