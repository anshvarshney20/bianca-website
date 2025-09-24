import React, { useState, useRef, useEffect } from 'react';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isFirstMessage, setIsFirstMessage] = useState(true);

  const messagesEndRef = useRef(null);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const addMessage = (message, sender) => {
    if (isFirstMessage && sender === 'user') {
      setMessages([]);
      setIsFirstMessage(false);
    }
    setMessages(prev => [...prev, { text: message, sender }]);
  };

  const sendMessage = () => {
    const message = inputValue.trim();
    if (!message) return;

    addMessage(message, 'user');
    setInputValue('');
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      generateBotResponse(message);
    }, 1000 + Math.random() * 1000);
  };

  const sendSuggestion = (text) => {
    setInputValue(text);
    setTimeout(sendMessage, 100);
  };

  const generateBotResponse = (userMessage) => {
    const responses = [
      "That's an interesting question! I'd be happy to help you with that.",
      "Thanks for reaching out! Let me provide you with some information.",
      "Great question! I can definitely assist you with that topic.",
      "I understand what you're looking for. Here's what I can tell you:",
      "That's a wonderful question! I'm here to help you find the answer.",
      "I appreciate you asking! Let me share some insights on that.",
      "Excellent question! I'd love to help you explore that further.",
      "Thanks for your message! I can provide some guidance on that."
    ];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    addMessage(randomResponse, 'bot');
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chatbot-container">
      <button className={`chat-toggle ${isOpen ? 'active' : ''}`} onClick={toggleChat}>
        {/* <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.959 8.959 0 01-4.906-1.405L3 21l2.595-5.094A8.959 8.959 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
        </svg> */}
        <img src="../assets/img/chatbotIcon.png" alt="" />
      </button>

      <div className={`chat-window ${isOpen ? 'active' : ''}`}>
        <div className="chat-header">
          <div className="bot-avatar">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="bot-info">
            <h3>AI Assistant</h3>
            <div className="bot-status">
              <span className="status-dot"></span>
              <span>Online</span>
            </div>
          </div>
        </div>

        <div className="chat-messages" id="chatMessages">
          {messages.length === 0 && (
            <div className="welcome-message">
              <h4>👋 Welcome!</h4>
              <p>I'm your AI assistant. How can I help you today?</p>
              <div className="suggestions">
                <div className="suggestion-chip" onClick={() => sendSuggestion('Tell me about your services')}>Tell me about your services</div>
                <div className="suggestion-chip" onClick={() => sendSuggestion('How can you help me?')}>How can you help me?</div>
                <div className="suggestion-chip" onClick={() => sendSuggestion('What can you do?')}>What can you do?</div>
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              {msg.sender === 'bot' && (
                <div className="mini-avatar">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              <div className="message-content">{msg.text}</div>
            </div>
          ))}

          <div ref={messagesEndRef}></div>
        </div>

        {isTyping && (
          <div className="typing-indicator active">
            <div className="mini-avatar">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="typing-dots">
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
              <div className="typing-dot"></div>
            </div>
          </div>
        )}

        <div className="chat-input-container">
          <div className="chat-input">
            <textarea
              className="input-field"
              placeholder="Type your message..."
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              style={{ height: 'auto' }}
              onInput={(e) => e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'}
            />
            <button className="send-btn" onClick={sendMessage}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
