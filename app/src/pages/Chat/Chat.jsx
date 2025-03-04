import React, { useState} from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-regular-svg-icons';
import "./Chat.css";


export default function Chat() {
  const [currentUser, setCurrentUser] = useState("John Doe");
  const [messages, setMessages] = useState({
    "John Doe": [
      { type: "sent", text: "Hey John, how’s your day going?" },
      { type: "replies", text: "Hey! Not too bad, just finished work. How about you" }
    ],
    "Jane Doe": [
      { type: "replies", text: "Do you ever wonder if we’re all just characters in someone else’s story?" },
    ],
    "Alice": [
      { type: "replies", text: "I tried cooking today. The smoke detector is now my biggest fan." }
    ]
  });

  const [inputValue, setInputValue] = useState("");


  const handleSendMessage = () => {
    if (inputValue.trim()) {
      setMessages((prev) => ({
        ...prev,
        [currentUser]: [...prev[currentUser], { type: "sent", text: inputValue }]
      }));
      setInputValue("");
    }
  };

  const handleSwitchUser = (user) => {
    setCurrentUser(user);
  };
  

  return (
    <div className="wrapper">
      <div className="sidebar">
        <div className="contacts">
          <ul>
            {Object.keys(messages).map((user) => (
              <li key={user}
              className={`contact ${currentUser === user ? "active" : ""}`}
              onClick={() => handleSwitchUser(user)}
              >
                {user}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="content">
        <div className="contact-profile">
        <img src={`https://i.pravatar.cc/40?u=${currentUser}`} alt={currentUser} />
        <p>{currentUser}</p>
        </div>
        <div className="messages">
          <ul>
            {messages[currentUser].map((message,index) => (
              <li key={index} className={message.type}>
                {message.type === "replies" && (<img src={`https://i.pravatar.cc/40?u=${currentUser}`} alt={currentUser} />)}
                <div className="message-content">
                  <span className="message-date">29. jaanuar 2025 20:00</span>
                  <p>{message.text}</p>
                </div>
              </li>
            ))}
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
