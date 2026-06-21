import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Key, HelpCircle } from 'lucide-react';

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      sender: 'ai',
      text: '🌱 Hello! I am your EcoTrack Assistant. Ask me anything about carbon footprints, eco-friendly product swaps, or tips to reduce emissions!'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [customKey, setCustomKey] = useState(sessionStorage.getItem('custom_gemini_key') || '');
  const [showKeyInput, setShowKeyInput] = useState(false);

  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userMsg = { sender: 'user', text: message };
    setChatHistory(prev => [...prev, userMsg]);
    setMessage('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-key': customKey
        },
        body: JSON.stringify({
          message: userMsg.text,
          history: chatHistory.slice(-6), // Send last few messages for context
          customKey: customKey || undefined
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setChatHistory(prev => [...prev, { sender: 'ai', text: data.text }]);
      } else {
        setChatHistory(prev => [...prev, { 
          sender: 'ai', 
          text: `⚠️ Error: ${data.error || 'Failed to generate response.'}` 
        }]);
      }
    } catch (err) {
      console.error('AI chat error:', err);
      setChatHistory(prev => [...prev, { 
        sender: 'ai', 
        text: '❌ Network error. Make sure the backend server is running on port 5000.' 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const saveCustomKey = (e) => {
    e.preventDefault();
    sessionStorage.setItem('custom_gemini_key', customKey);
    setShowKeyInput(false);
    setChatHistory(prev => [...prev, {
      sender: 'ai',
      text: '🔑 API Key updated! I will now use this key for full conversational capabilities.'
    }]);
  };

  return (
    <div style={styles.container}>
      {/* Floating Action Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)} 
          style={styles.fab}
          className="glow-btn"
        >
          <Sparkles size={20} color="#052e16" />
          <span style={styles.fabText}>Eco AI</span>
        </button>
      )}

      {/* Expandable Chat Window */}
      {isOpen && (
        <div style={styles.chatWindow} className="glass-card">
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.headerTitle}>
              <Sparkles size={16} color="var(--primary)" />
              <span style={{ fontWeight: '700' }}>EcoTrack AI Assistant</span>
              <span style={styles.onlineBadge}></span>
            </div>
            <div style={styles.headerButtons}>
              <button 
                onClick={() => setShowKeyInput(!showKeyInput)} 
                style={styles.iconBtn}
                title="Configure Gemini API Key"
              >
                <Key size={16} color={customKey ? 'var(--primary)' : 'var(--text-secondary)'} />
              </button>
              <button onClick={() => setIsOpen(false)} style={styles.iconBtn}>
                <X size={16} color="var(--text-secondary)" />
              </button>
            </div>
          </div>

          {/* API Key Configuration Panel */}
          {showKeyInput && (
            <form onSubmit={saveCustomKey} style={styles.keyPanel}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                Optional: Enter your Gemini API Key. It remains stored in your browser session only.
              </div>
              <div style={styles.keyInputRow}>
                <input 
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder="AIzaSy..."
                  style={styles.keyInput}
                />
                <button type="submit" style={styles.keySubmitBtn}>Save</button>
              </div>
            </form>
          )}

          {/* Messages Feed */}
          <div style={styles.messagesContainer}>
            {chatHistory.map((msg, index) => {
              const isUser = msg.sender === 'user';
              return (
                <div 
                  key={index} 
                  style={{ 
                    ...styles.messageWrapper, 
                    justifyContent: isUser ? 'flex-end' : 'flex-start' 
                  }}
                >
                  <div 
                    style={{ 
                      ...styles.messageBubble, 
                      backgroundColor: isUser ? 'var(--primary-glow)' : 'rgba(13, 21, 18, 0.5)',
                      borderColor: isUser ? 'var(--primary)' : 'var(--border-light)',
                      borderBottomRightRadius: isUser ? '2px' : '12px',
                      borderBottomLeftRadius: isUser ? '12px' : '2px'
                    }}
                  >
                    {/* Render basic markdown-like structures manually for styling */}
                    <div style={styles.messageText}>
                      {msg.text.split('\n').map((line, idx) => {
                        // Very simple parser for lists and headers
                        if (line.startsWith('*')) {
                          return <div key={idx} style={styles.bullet}>{line.replace('*', '•')}</div>;
                        }
                        if (line.match(/^\d+\./)) {
                          return <div key={idx} style={styles.bullet}>{line}</div>;
                        }
                        return <p key={idx} style={{ marginBottom: idx === msg.text.split('\n').length - 1 ? 0 : '0.5rem' }}>{line}</p>;
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {/* Loading Indicator */}
            {loading && (
              <div style={{ ...styles.messageWrapper, justifyContent: 'flex-start' }}>
                <div style={{ ...styles.messageBubble, backgroundColor: 'rgba(13, 21, 18, 0.5)', borderColor: 'var(--border-light)' }}>
                  <div style={styles.loader}>
                    <span style={styles.dot}></span>
                    <span style={{ ...styles.dot, animationDelay: '0.2s' }}></span>
                    <span style={{ ...styles.dot, animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Form Input */}
          <form onSubmit={handleSend} style={styles.inputForm}>
            <input 
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask a sustainability question..."
              style={styles.chatInput}
              disabled={loading}
            />
            <button 
              type="submit" 
              style={{ 
                ...styles.sendBtn, 
                opacity: message.trim() ? 1 : 0.6 
              }}
              disabled={!message.trim() || loading}
            >
              <Send size={16} color="#080d0b" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    position: 'fixed',
    bottom: '2rem',
    right: '2rem',
    zIndex: 999,
  },
  fab: {
    padding: '0.875rem 1.25rem',
    borderRadius: '30px',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
    border: 'none',
  },
  fabText: {
    fontWeight: '700',
    fontSize: '0.9rem',
    letterSpacing: '0.02em',
  },
  chatWindow: {
    width: '380px',
    height: '500px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    padding: '0 !important', // Clear default glass padding
    border: '1px solid var(--border-medium)',
  },
  header: {
    padding: '1rem',
    borderBottom: '1px solid var(--border-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'rgba(13, 21, 18, 0.4)',
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
  },
  onlineBadge: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    boxShadow: '0 0 8px var(--primary)',
  },
  headerButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0.25rem',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    ':hover': {
      backgroundColor: 'rgba(255, 255, 255, 0.05)'
    }
  },
  keyPanel: {
    padding: '0.75rem 1rem',
    borderBottom: '1px solid var(--border-light)',
    backgroundColor: 'rgba(20, 184, 166, 0.05)',
  },
  keyInputRow: {
    display: 'flex',
    gap: '0.5rem',
  },
  keyInput: {
    flexGrow: 1,
    background: '#080d0b',
    border: '1px solid var(--border-light)',
    borderRadius: '4px',
    color: '#fff',
    padding: '0.375rem 0.5rem',
    fontSize: '0.8rem',
    outline: 'none',
  },
  keySubmitBtn: {
    background: 'var(--primary)',
    border: 'none',
    color: '#000',
    fontWeight: '600',
    padding: '0.375rem 0.75rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.8rem',
  },
  messagesContainer: {
    flexGrow: 1,
    padding: '1rem',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  messageWrapper: {
    display: 'flex',
    width: '100%',
  },
  messageBubble: {
    maxWidth: '85%',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid transparent',
  },
  messageText: {
    fontSize: '0.875rem',
    color: 'var(--text-primary)',
    wordBreak: 'break-word',
  },
  bullet: {
    paddingLeft: '0.5rem',
    textIndent: '-0.5rem',
    margin: '0.25rem 0',
  },
  inputForm: {
    padding: '0.875rem 1rem',
    borderTop: '1px solid var(--border-light)',
    display: 'flex',
    gap: '0.75rem',
    backgroundColor: 'rgba(13, 21, 18, 0.4)',
  },
  chatInput: {
    flexGrow: 1,
    background: 'rgba(8, 13, 11, 0.8)',
    border: '1px solid var(--border-light)',
    borderRadius: '20px',
    padding: '0.5rem 1rem',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-family)',
    fontSize: '0.875rem',
    outline: 'none',
  },
  sendBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  loader: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    height: '16px',
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--primary)',
    display: 'inline-block',
    animation: 'pulse 1.2s infinite ease-in-out',
  }
};
// Inject animation into HTML style dynamically for dot pulses
const styleSheet = document.styleSheets[0];
if (styleSheet) {
  try {
    styleSheet.insertRule(`
      @keyframes pulse {
        0%, 100% { transform: scale(0.6); opacity: 0.4; }
        50% { transform: scale(1.2); opacity: 1; }
      }
    `, styleSheet.cssRules.length);
  } catch (e) {
    // Silently ignore if insertion fails
  }
}
