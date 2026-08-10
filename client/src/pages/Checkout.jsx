import { useState } from 'react';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import { useNavigate, Link } from 'react-router-dom';

function Checkout() {
  const { cart, cartTotal, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const items = cart.map((item) => ({
        _id: item._id,
        name: item.name,
        quantity: item.quantity
      }));

      const res = await API.post(
        '/orders/place',
        { items, deliveryAddress: address },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage('Order placed successfully!');
      clearCart();
      setTimeout(() => navigate('/my-orders'), 1500);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', textAlign: 'center' }}>
        <p>Your cart is empty.</p>
        <Link to="/">Go back to store</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Link to="/cart">&larr; Back to Cart</Link>
      <h2>Checkout</h2>

      <div style={{ marginBottom: '20px' }}>
        {cart.map((item) => (
          <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
            <span>{item.name} x {item.quantity}</span>
            <span>₹{item.price * item.quantity}</span>
          </div>
        ))}
        <hr />
        <h3 style={{ textAlign: 'right' }}>Total: ₹{cartTotal}</h3>
      </div>

      <form onSubmit={handlePlaceOrder}>
        <label>Delivery Address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          required
          rows={4}
          placeholder="Enter your full delivery address"
          style={{ width: '100%', padding: '10px', marginTop: '8px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #ccc' }}
        />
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
            fontSize: '16px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>

      {message && <p style={{ marginTop: '15px' }}>{message}</p>}
    </div>
  );
}

export default Checkout;