import { useState, useRef, useEffect } from 'react';
import API from '../api/axios';

function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: "Hi! I'm the MedIntel assistant. Type a medicine name to see quick info, or ask about your orders and site features." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
    };
    recognition.start();
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    await sendMessage(input.trim());
  };

  const sendMessage = async (userMessage) => {
    setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
    setInput('');
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post('/chatbot/message', { message: userMessage }, { headers });
      setMessages((prev) => [...prev, {
        sender: 'bot',
        text: res.data.reply,
        suggestions: res.data.suggestions || [],
        medicineActions: res.data.medicineActions || null
      }]);
    } catch (error) {
      setMessages((prev) => [...prev, { sender: 'bot', text: "Sorry, I couldn't process that. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (medicineName) => {
    sendMessage(medicineName);
  };

  const handleActionClick = (medicineName, actionType) => {
    const queryMap = {
      uses: `uses of ${medicineName}`,
      prosCons: `pros and cons of ${medicineName}`,
      price: `price of ${medicineName}`,
      composition: `composition of ${medicineName}`,
      manufacturer: `manufacturer of ${medicineName}`,
      prescription: `does ${medicineName} need prescription`
    };
    sendMessage(queryMap[actionType]);
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000, fontFamily: 'Arial, sans-serif' }}>
      {isOpen && (
        <div style={{
          width: '320px',
          height: '440px',
          backgroundColor: 'white',
          borderRadius: '12px',
          boxShadow: '0 6px 24px rgba(0,0,0,0.2)',
          display: 'flex',
          flexDirection: 'column',
          marginBottom: '10px',
          overflow: 'hidden'
        }}>
          <div style={{
            backgroundColor: '#0b6e4f',
            color: 'white',
            padding: '14px 16px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <strong>MedIntel Assistant</strong>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'white', fontSize: '18px', cursor: 'pointer' }}
            >
              ×
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', backgroundColor: '#f9f9f9' }}>
            {messages.map((msg, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  marginBottom: '10px'
                }}
              >
                <div style={{
                  maxWidth: '85%',
                  padding: '8px 12px',
                  borderRadius: '12px',
                  fontSize: '14px',
                  backgroundColor: msg.sender === 'user' ? '#0b6e4f' : '#e8e8e8',
                  color: msg.sender === 'user' ? 'white' : '#333'
                }}>
                  {msg.text}
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '6px', maxWidth: '85%' }}>
                    {msg.suggestions.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => handleSuggestionClick(s.name)}
                        style={{
                          textAlign: 'left',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: '1px solid #0b6e4f',
                          backgroundColor: 'white',
                          color: '#0b6e4f',
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                )}

                {msg.medicineActions && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px', maxWidth: '95%' }}>
                    {[
                      { key: 'uses', label: 'Uses' },
                      { key: 'prosCons', label: 'Advantages & Disadvantages' },
                      { key: 'price', label: 'Price & Stock' },
                      { key: 'composition', label: 'Composition' },
                      { key: 'manufacturer', label: 'Manufacturer' },
                      { key: 'prescription', label: 'Needs Prescription?' }
                    ].map((action) => (
                      <button
                        key={action.key}
                        onClick={() => handleActionClick(msg.medicineActions.name, action.key)}
                        style={{
                          padding: '7px 12px',
                          borderRadius: '16px',
                          border: '1px solid #0b6e4f',
                          backgroundColor: '#eef6f2',
                          color: '#0b6e4f',
                          fontSize: '13px',
                          cursor: 'pointer'
                        }}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && <div style={{ fontSize: '13px', color: '#999' }}>Typing...</div>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', borderTop: '1px solid #eee' }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or speak your question..."
              style={{ flex: 1, border: 'none', padding: '12px', outline: 'none', fontSize: '14px' }}
            />
            <button
              type="button"
              onClick={handleVoiceInput}
              title="Speak your question"
              style={{
                backgroundColor: isListening ? '#d9534f' : '#f0f0f0',
                color: isListening ? 'white' : '#333',
                border: 'none',
                padding: '0 14px',
                cursor: 'pointer',
                fontSize: '16px'
              }}
            >
              🎤
            </button>
            <button
              type="submit"
              style={{
                backgroundColor: '#0b6e4f',
                color: 'white',
                border: 'none',
                padding: '0 18px',
                cursor: 'pointer'
              }}
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: '#0b6e4f',
          color: 'white',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }}
      >
        {isOpen ? '×' : '💬'}
      </button>
    </div>
  );
}

export default ChatWidget;