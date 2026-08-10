import { useEffect, useState } from 'react';
import API from '../api/axios';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

function Home() {
  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState('');
  const [addedIds, setAddedIds] = useState(new Set());
  const [isListening, setIsListening] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));
  const { addToCart, cartCount } = useCart();

  useEffect(() => {
    if (!isSearchMode) {
      fetchMedicines(page);
    }
  }, [page]);

  const fetchMedicines = async (pageNum) => {
    try {
      const res = await API.get(`/medicines?page=${pageNum}&limit=24`);
      setMedicines(res.data.medicines);
      setTotalPages(res.data.totalPages);
      setTotalCount(res.data.totalCount);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSearchByText = async (value) => {
    if (!value.trim()) {
      setIsSearchMode(false);
      setPage(1);
      fetchMedicines(1);
      return;
    }
    try {
      setIsSearchMode(true);
      const res = await API.get(`/medicines/search?name=${value}`);
      setMedicines(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearch(value);
    handleSearchByText(value);
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice search is not supported in this browser. Try Chrome or Edge.');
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
      setSearch(transcript);
      handleSearchByText(transcript);
    };
    recognition.start();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  };

  const handleAddToCart = (med) => {
    addToCart(med);
    setAddedIds((prev) => new Set(prev).add(med._id));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(med._id);
        return next;
      });
    }, 2000);
  };

  const navButtonStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '9px 16px',
    borderRadius: '20px',
    backgroundColor: '#eef5f0',
    color: '#0b6e4f',
    textDecoration: 'none',
    fontWeight: 500,
    fontSize: '14px',
    whiteSpace: 'nowrap',
    border: '1px solid transparent',
    transition: 'all 0.15s'
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px', fontFamily: "'Inter', sans-serif", color: '#1c2924' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,700&family=Inter:wght@400;500;600;700&display=swap');
        .mi-nav-btn:hover { background-color: #0b6e4f !important; color: white !important; }
        .mi-logout-btn:hover { background-color: #073d2c !important; }
      `}</style>

      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        flexWrap: 'wrap', gap: '16px', paddingBottom: '20px', marginBottom: '25px',
        borderBottom: '1px solid #e5e0d5'
      }}>
        <div>
          <h1 style={{
            fontFamily: "'Fraunces', serif", fontSize: '32px', fontWeight: 700,
            color: '#073d2c', margin: 0, lineHeight: 1
          }}>
            MedIntel <span style={{ color: '#0b6e4f' }}>Pharmacy</span>
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/upload-prescription" className="mi-nav-btn" style={navButtonStyle}>📋 Upload Prescription</Link>
          <Link to="/reminders" className="mi-nav-btn" style={navButtonStyle}>⏰ Reminders</Link>
          <Link to="/cart" className="mi-nav-btn" style={navButtonStyle}>🛒 Cart ({cartCount})</Link>

          {user ? (
            <>
              {user.role === 'admin' && (
                <Link to="/admin" className="mi-nav-btn" style={{ ...navButtonStyle, backgroundColor: '#fff4e0', color: '#8a6400' }}>⚙️ Admin</Link>
              )}
              <Link to="/my-orders" className="mi-nav-btn" style={navButtonStyle}>📦 My Orders</Link>
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px', marginLeft: '6px',
                paddingLeft: '14px', borderLeft: '1px solid #e5e0d5'
              }}>
                <span style={{ fontSize: '14px', color: '#3f4c46' }}>
                  Hi, <strong>{user.name}</strong>
                </span>
                <button
                  onClick={handleLogout}
                  className="mi-logout-btn"
                  style={{
                    padding: '9px 16px', borderRadius: '20px', border: 'none',
                    backgroundColor: '#0b6e4f', color: 'white', fontWeight: 500,
                    fontSize: '14px', cursor: 'pointer', transition: 'background-color 0.15s'
                  }}
                >
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" style={{ padding: '9px 16px', color: '#0b6e4f', textDecoration: 'none', fontWeight: 500, fontSize: '14px' }}>Login</Link>
              <Link to="/register" style={{
                padding: '9px 18px', borderRadius: '20px', backgroundColor: '#0b6e4f',
                color: 'white', textDecoration: 'none', fontWeight: 500, fontSize: '14px'
              }}>
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="Search medicines, or click the mic to speak..."
          value={search}
          onChange={handleSearch}
          style={{ flex: 1, padding: '13px 16px', fontSize: '15px', borderRadius: '10px', border: '1px solid #d8d2c2', outline: 'none' }}
        />
        <button
          onClick={handleVoiceSearch}
          title="Search by voice"
          style={{
            padding: '0 20px',
            borderRadius: '10px',
            border: 'none',
            backgroundColor: isListening ? '#d9534f' : '#0b6e4f',
            color: 'white',
            fontSize: '18px',
            cursor: 'pointer'
          }}
        >
          {isListening ? '● Listening...' : '🎤'}
        </button>
      </div>

      {!isSearchMode && (
        <p style={{ fontSize: '13px', color: '#8a8375', marginBottom: '20px' }}>
          Showing page {page} of {totalPages} ({totalCount} total medicines)
        </p>
      )}

      {medicines.length === 0 ? (
        <p>No medicines found.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
          {medicines.map((med) => (
            <div key={med._id} style={{
              border: '1px solid #e5e0d5',
              borderRadius: '12px',
              padding: '18px',
              backgroundColor: 'white',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
            }}>
              <h3 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>{med.name}</h3>
              {med.dosage && <p style={{ margin: '2px 0', fontSize: '13px', color: '#555' }}>{med.dosage}</p>}
              <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>{med.manufacturer}</p>
              <p style={{ margin: '4px 0', fontSize: '13px', color: '#999' }}>{med.category}</p>
              {med.requiresPrescription && (
                <p style={{ margin: '4px 0', fontSize: '12px', color: '#d9534f' }}>Prescription required</p>
              )}
              <p style={{ margin: '10px 0', fontWeight: 700, fontSize: '19px', color: '#073d2c' }}>₹{med.price}</p>
              <p style={{ margin: '4px 0', fontSize: '13px', color: med.stock > 0 ? 'green' : 'red' }}>
                {med.stock > 0 ? `In Stock (${med.stock})` : 'Out of Stock'}
              </p>
              <button
                disabled={med.stock === 0}
                onClick={() => handleAddToCart(med)}
                style={{
                  width: '100%',
                  padding: '11px',
                  marginTop: '10px',
                  backgroundColor: med.stock === 0 ? '#ccc' : (addedIds.has(med._id) ? '#28a745' : '#0b6e4f'),
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: 500,
                  cursor: med.stock === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                {addedIds.has(med._id) ? 'Added to Cart ✓' : 'Add to Cart'}
              </button>
            </div>
          ))}
        </div>
      )}

      {!isSearchMode && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '30px' }}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #d8d2c2', backgroundColor: 'white', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
          >
            Previous
          </button>
          <span style={{ padding: '9px 12px', fontSize: '14px' }}>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{ padding: '9px 18px', borderRadius: '8px', border: '1px solid #d8d2c2', backgroundColor: 'white', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default Home;
//Alprax 0.25 Tablet
//Ativan 2mg Tablet