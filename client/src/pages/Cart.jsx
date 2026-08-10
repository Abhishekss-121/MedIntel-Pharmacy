import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';

function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal } = useCart();
  const [warnings, setWarnings] = useState([]);
  const [checkingInteractions, setCheckingInteractions] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    checkInteractions();
  }, [cart]);

  const checkInteractions = async () => {
    if (cart.length < 2) {
      setWarnings([]);
      return;
    }

    setCheckingInteractions(true);
    try {
      const token = localStorage.getItem('token');
      const items = cart.map((item) => ({ name: item.name, dosage: item.dosage }));
      const res = await API.post(
        '/interactions/check',
        { items },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setWarnings(res.data.warnings);
    } catch (error) {
      console.log(error);
    } finally {
      setCheckingInteractions(false);
    }
  };

  const severityStyle = (severity) => {
    switch (severity) {
      case 'high': return { bg: '#fdecea', border: '#d9534f', text: '#a12a22', label: 'High Risk' };
      case 'moderate': return { bg: '#fff8e1', border: '#e0a800', text: '#8a6400', label: 'Moderate Risk' };
      default: return { bg: '#eef6ff', border: '#0275d8', text: '#0056a3', label: 'Low Risk' };
    }
  };

  const handleCheckout = () => {
    const user = localStorage.getItem('user');
    if (!user) {
      alert('Please login to checkout');
      navigate('/login');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Link to="/">&larr; Back to Store</Link>
      <h2>Your Cart</h2>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <div>
          {checkingInteractions && (
            <p style={{ fontSize: '13px', color: '#999' }}>Checking for drug interactions...</p>
          )}

          {warnings.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              {warnings.map((w, idx) => {
                const style = severityStyle(w.severity);
                return (
                  <div key={idx} style={{
                    backgroundColor: style.bg,
                    border: `1px solid ${style.border}`,
                    borderRadius: '8px',
                    padding: '12px 15px',
                    marginBottom: '10px'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ color: style.text }}>⚠ {style.label}: {w.medicineA} + {w.medicineB}</strong>
                    </div>
                    <p style={{ margin: '6px 0 0 0', fontSize: '14px', color: style.text }}>{w.reason}</p>
                  </div>
                );
              })}
              <p style={{ fontSize: '12px', color: '#999' }}>
                This is an automated check based on a limited reference list and does not replace advice from a doctor or pharmacist.
              </p>
            </div>
          )}

          {cart.map((item) => (
            <div key={item._id} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid #eee',
              padding: '12px 0'
            }}>
              <div>
                <strong>{item.name}</strong>
                <p style={{ margin: '4px 0', color: '#666', fontSize: '14px' }}>₹{item.price} each</p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button onClick={() => updateQuantity(item._id, item.quantity - 1)} style={{ padding: '5px 10px' }}>-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, item.quantity + 1)} style={{ padding: '5px 10px' }}>+</button>
              </div>

              <div style={{ minWidth: '80px', textAlign: 'right' }}>
                ₹{item.price * item.quantity}
              </div>

              <button onClick={() => removeFromCart(item._id)} style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}>
                Remove
              </button>
            </div>
          ))}

          <div style={{ marginTop: '20px', textAlign: 'right' }}>
            <h3>Total: ₹{cartTotal}</h3>
            <button
              onClick={handleCheckout}
              style={{
                padding: '12px 30px',
                backgroundColor: '#0b6e4f',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                cursor: 'pointer'
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;