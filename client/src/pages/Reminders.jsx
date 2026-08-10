import { useEffect, useState, useRef } from 'react';
import API from '../api/axios';
import { Link } from 'react-router-dom';

function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [medicineName, setMedicineName] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [orderedMedicines, setOrderedMedicines] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [time, setTime] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [notifyVia, setNotifyVia] = useState('email');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const searchTimeout = useRef(null);

  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchReminders();
    fetchOrderedMedicines();
  }, []);

  const fetchReminders = async () => {
    try {
      const res = await API.get('/reminders/my-reminders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReminders(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchOrderedMedicines = async () => {
    try {
      const res = await API.get('/orders/my-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });

      const seen = new Set();
      const uniqueMeds = [];
      res.data.forEach((order) => {
        order.items.forEach((item) => {
          const key = item.name;
          if (!seen.has(key)) {
            seen.add(key);
            uniqueMeds.push({ _id: item.medicine || key, name: item.name, dosage: '' });
          }
        });
      });
      setOrderedMedicines(uniqueMeds.slice(0, 10));
    } catch (error) {
      console.log(error);
    }
  };

  const handleMedicineNameChange = (e) => {
    const value = e.target.value;
    setMedicineName(value);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(orderedMedicines.length > 0);
      return;
    }

    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await API.get(`/medicines/search?name=${value}`);
        setSuggestions(res.data.slice(0, 8));
        setShowSuggestions(true);
      } catch (error) {
        console.log(error);
      }
    }, 300);
  };

  const handleFocus = () => {
    if (medicineName.trim().length < 2 && orderedMedicines.length > 0) {
      setShowSuggestions(true);
    } else if (suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleSelectSuggestion = (med) => {
    const label = med.dosage ? `${med.name} (${med.dosage})` : med.name;
    setMedicineName(label);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      await API.post(
        '/reminders/create',
        { medicineName, time, frequency, notifyVia, phoneNumber },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('Reminder set successfully. You will receive an email at this time.');
      setMedicineName('');
      setTime('');
      setPhoneNumber('');
      fetchReminders();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      await API.patch(`/reminders/toggle/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReminders();
    } catch (error) {
      console.log(error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/reminders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchReminders();
    } catch (error) {
      console.log(error);
    }
  };

  const isSearching = medicineName.trim().length >= 2;
  const dropdownList = isSearching ? suggestions : orderedMedicines;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Link to="/">&larr; Back to Store</Link>
      <h2>Medication Reminders</h2>
      <p style={{ color: '#666' }}>Set a reminder and we'll email you at the scheduled time.</p>
      <p style={{
        backgroundColor: '#f0f7f4',
        padding: '10px 14px',
        borderRadius: '6px',
        fontSize: '14px',
        color: '#0b6e4f',
        marginBottom: '20px'
      }}>
        Reminders will be sent to: <strong>{user?.email || 'your registered email'}</strong>
      </p>

      <form onSubmit={handleCreate} style={{
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '25px'
      }}>
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="Medicine Name"
            value={medicineName}
            onChange={handleMedicineNameChange}
            onFocus={handleFocus}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
            autoComplete="off"
            required
            style={{ width: '100%', padding: '10px', marginBottom: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
          />

          {showSuggestions && dropdownList.length > 0 && (
            <div style={{
              position: 'absolute',
              top: '42px',
              left: 0,
              right: 0,
              backgroundColor: 'white',
              border: '1px solid #ddd',
              borderRadius: '6px',
              maxHeight: '240px',
              overflowY: 'auto',
              zIndex: 10,
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
            }}>
              {!isSearching && (
                <div style={{ padding: '8px 12px', fontSize: '12px', color: '#999', backgroundColor: '#fafafa', borderBottom: '1px solid #eee' }}>
                  Your previously ordered medicines
                </div>
              )}
              {dropdownList.map((med, idx) => (
                <div
                  key={med._id || idx}
                  onMouseDown={() => handleSelectSuggestion(med)}
                  style={{
                    padding: '10px 12px',
                    cursor: 'pointer',
                    borderBottom: '1px solid #f0f0f0'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                >
                  <strong>{med.name}</strong>
                  {med.dosage && <span style={{ color: '#666', fontSize: '13px' }}> — {med.dosage}</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        <label style={{ fontSize: '13px', color: '#666' }}>Time (24-hour)</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
          style={{ width: '100%', padding: '10px', marginTop: '4px', marginBottom: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
        />
        <label style={{ fontSize: '13px', color: '#666' }}>Frequency</label>
        <select
          value={frequency}
          onChange={(e) => setFrequency(e.target.value)}
          style={{ width: '100%', padding: '10px', marginTop: '4px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
        >
          <option value="daily">Every day</option>
          <option value="once">Just once</option>
        </select>

        <label style={{ fontSize: '13px', color: '#666' }}>Notify me via</label>
        <div style={{ display: 'flex', gap: '10px', marginTop: '6px', marginBottom: '12px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #ccc', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', flex: 1 }}>
            <input type="radio" name="notifyVia" value="email" checked={notifyVia === 'email'} onChange={(e) => setNotifyVia(e.target.value)} />
            Email
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #ccc', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', flex: 1 }}>
            <input type="radio" name="notifyVia" value="phone" checked={notifyVia === 'phone'} onChange={(e) => setNotifyVia(e.target.value)} />
            Phone
          </label>
        </div>

        {notifyVia === 'phone' && (
          <div>
            <input
              type="tel"
              placeholder="Phone number (e.g. 9876543210)"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '6px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
            <p style={{ fontSize: '12px', color: '#e0a800', marginBottom: '12px' }}>
              SMS delivery is not active yet in this version — your number will be saved for when it's enabled. Reminders will be sent to your email in the meantime.
            </p>
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#0b6e4f',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Setting reminder...' : 'Set Reminder'}
        </button>
      </form>

      {message && <p style={{ color: message.includes('success') ? 'green' : 'red' }}>{message}</p>}

      <h3>Your Reminders</h3>
      {reminders.length === 0 ? (
        <p>No reminders set yet.</p>
      ) : (
        reminders.map((rem) => (
          <div key={rem._id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            border: '1px solid #e0e0e0',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '10px',
            opacity: rem.active ? 1 : 0.5
          }}>
            <div>
              <strong>{rem.medicineName}</strong>
              <p style={{ margin: '2px 0', fontSize: '13px', color: '#666' }}>
                {rem.time} — {rem.frequency === 'daily' ? 'Every day' : 'One time'} — {rem.active ? 'Active' : 'Paused'}
              </p>
            </div>
            <div>
              <button
                onClick={() => handleToggle(rem._id)}
                style={{ marginRight: '8px', padding: '6px 12px', cursor: 'pointer' }}
              >
                {rem.active ? 'Pause' : 'Resume'}
              </button>
              <button
                onClick={() => handleDelete(rem._id)}
                style={{ padding: '6px 12px', color: 'red', cursor: 'pointer' }}
              >
                Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export default Reminders;