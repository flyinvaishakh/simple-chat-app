import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Send, LogOut, MessageSquare } from 'lucide-react';
import './index.css';

// Connect to the backend server
const socket = io('http://localhost:3001');

function App() {
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [messages, setMessages] = useState([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Listen for past messages upon connection
    socket.on('past_messages', (pastMessages) => {
      setMessages(pastMessages);
    });

    // Listen for incoming new messages
    socket.on('new_message', (message) => {
      setMessages((prevMessages) => [...prevMessages, message]);
    });

    return () => {
      socket.off('past_messages');
      socket.off('new_message');
    };
  }, []);

  // Auto-scroll to the latest message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleJoin = (e) => {
    e.preventDefault();
    if (username.trim()) {
      setIsJoined(true);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (currentMessage.trim()) {
      socket.emit('send_message', {
        username,
        text: currentMessage,
      });
      setCurrentMessage('');
    }
  };

  const handleLogout = () => {
    setIsJoined(false);
    setUsername('');
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (!isJoined) {
    return (
      <div className="glass-container login-screen">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
          <MessageSquare size={48} color="#818cf8" />
        </div>
        <h1>NovaChat</h1>
        <p>Enter a username to join the conversation.</p>
        <form onSubmit={handleJoin} className="input-group">
          <input
            type="text"
            className="input-field"
            placeholder="Your username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn-primary" disabled={!username.trim()}>
            Join Chat
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="glass-container chat-screen">
      <header className="chat-header">
        <h2>
          <MessageSquare size={24} color="#818cf8" />
          NovaChat
          <span className="status-dot"></span>
        </h2>
        <button onClick={handleLogout} className="logout-btn">
          <LogOut size={16} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
          Leave
        </button>
      </header>

      <div className="message-list">
        {messages.map((msg) => {
          const isSelf = msg.username === username;
          return (
            <div key={msg.id} className={`message-wrapper ${isSelf ? 'self' : 'other'}`}>
              <div className="message-sender">{isSelf ? 'You' : msg.username}</div>
              <div className="message-bubble">{msg.text}</div>
              <div className="message-time">{formatTime(msg.timestamp)}</div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-input-area">
        <input
          type="text"
          className="input-field"
          placeholder="Type your message..."
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
        />
        <button type="submit" className="send-btn" disabled={!currentMessage.trim()}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
}

export default App;
