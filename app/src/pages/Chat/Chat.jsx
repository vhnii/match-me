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
  const [unreadMessages, setUnreadMessages] = useState({});
  const [inputValue, setInputValue] = useState("");
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const chosenUserRef = useRef(chosenUser);
  const navigate = useNavigate();
  
  
  // Get the userID from params (when redirected from profile page)
  const userIdFromURL = new URLSearchParams(useLocation().search).get("userId");

  // Function to scroll to bottom of messages
  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };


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
        const isChatOpen = chosenUserRef.current.id === receivedMessage.sender;

        const formattedReceivedMessage = {
          text: receivedMessage.message,
          type: isSentByCurrentUser ? "sent" : "reply",
          timestamp: receivedMessage.created_at ? format(new Date(receivedMessage.created_at), "dd. MMMM yyyy, HH:mm")
              : format(new Date(), "dd. MMMM yyyy, HH:mm")
        };

        setMessages((prev) => {
          const userMessages = prev[isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender] || [];


          return {
            ...prev,
            [isSentByCurrentUser ? receivedMessage.recipient_id : receivedMessage.sender]: [...userMessages, formattedReceivedMessage],
          };
        });

        if (!isChatOpen) {
          setUnreadMessages((prev) => ({
            ...prev,
            [receivedMessage.sender]: (prev[receivedMessage.sender] || 0) + 1,
          }))
        }

        // Only scroll to bottom for new messages
        scrollToBottom();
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


  // If 'chosenUser' state changes update ref also, so it can be used with ws
  useEffect(() => {
    chosenUserRef.current = chosenUser;
  }, [chosenUser]);


  useEffect(() => {
    if (!chosenUser.id) return;

    if (page === 1) {
      setMessages(prev => ({
        ...prev,
        [chosenUser.id]: []
      }));
      setHasMore(true);
    }

    const fetchMessages = async () => {
      if (loading) return;

      try {
        setLoading(true);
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


        if (page === 1) {
          formattedMessages.reverse();
        }


        // Save current scroll height before adding new messages
        const scrollContainer = messagesContainerRef.current;
        const prevScrollHeight = scrollContainer ? scrollContainer.scrollHeight : 0;

        setMessages((prev) => {
          // For new users or first page
          if (page === 1) {
            return {
              ...prev,
              [chosenUser.id]: formattedMessages
            };
          }

          return {
            ...prev,
            [chosenUser.id]: [...formattedMessages, ...(prev[chosenUser.id] || [])]
          };
        });

        if (formattedMessages.length < 20) {
          setHasMore(false);
        }

        if (page > 1 && scrollContainer && formattedMessages.length > 0) {
          setTimeout(() => {
            const newScrollHeight = scrollContainer.scrollHeight;
            scrollContainer.scrollTop = newScrollHeight - prevScrollHeight;
          }, 50);
        } else if (page === 1) {
          // Scroll to bottom for initial load
          setTimeout(scrollToBottom, 100);
        }

      } catch (err) {
        console.error("Error fetching messages:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [chosenUser.id, page]);


  const sortedConnections = [...connections].sort((a, b) => {
    const unreadA = unreadMessages[a.id] || 0;
    const unreadB = unreadMessages[b.id] || 0;
  
    // Sort by unread first
    if (unreadA !== unreadB) {
      return unreadB - unreadA;
    }
  
    // Then sort by the most recent message time
    const lastMessageA = messages[a.id]?.[messages[a.id].length - 1];
    const lastMessageB = messages[b.id]?.[messages[b.id].length - 1];
  
    if (!lastMessageA) return 1;
    if (!lastMessageB) return -1;
    return new Date(lastMessageB.timestamp) - new Date(lastMessageA.timestamp);
  });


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

      // Scroll to bottom when sending a new message
      setTimeout(scrollToBottom, 100);
    }
  };

  const handleSwitchUser = (user) => {
    setChosenUser({id: user.id, name: user.name, profile_picture: user.profile_picture});
    setPage(1); // Reset to first page when changing users
    setHasMore(true);

    // Mark messages as read
    setUnreadMessages((prev) => ({
      ...prev,
      [user.id]: 0,
    }));
  };

  const handleScroll = (e) => {
    if (e.target.scrollTop === 0 && hasMore && !loading) {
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
              {sortedConnections.map((user) => (
                  <li key={user.id} data-id={user.id}
                      className={`contact ${chosenUser.id === user.id ? "active" : ""}`}
                      onClick={() => handleSwitchUser(user)}
                  >
                    {user.name}
                    {unreadMessages[user.id] > 0 && (
                      <span className="unread-badge">{unreadMessages[user.id]}</span>
                    )}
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
          <div className="messages" ref={messagesContainerRef} onScroll={handleScroll}>
            {loading && page > 1 && (
                <div className="loading-messages">Loading more messages...</div>
            )}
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
            <input
                type="text"
                placeholder="Write your message..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            />
            <button type="submit" onClick={handleSendMessage}>
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </div>
        </div>
      </div>
  );
}