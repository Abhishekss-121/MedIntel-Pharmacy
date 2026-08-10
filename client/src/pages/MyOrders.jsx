import { useEffect, useState } from 'react';
import API from '../api/axios';
import { Link } from 'react-router-dom';

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await API.get('/orders/my-orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const statusColor = (status) => {
    switch (status) {
      case 'pending': return '#e0a800';
      case 'confirmed': return '#0b6e4f';
      case 'shipped': return '#0275d8';
      case 'delivered': return '#28a745';
      case 'cancelled': return '#d9534f';
      default: return '#666';
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Link to="/">&larr; Back to Store</Link>
      <h2>My Orders</h2>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>You haven't placed any orders yet.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} style={{
            border: '1px solid #e0e0e0',
            borderRadius: '10px',
            padding: '16px',
            marginBottom: '15px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <span style={{ fontSize: '13px', color: '#888' }}>
                Order #{order._id.slice(-6).toUpperCase()} — {new Date(order.createdAt).toLocaleDateString()}
              </span>
              <span style={{ color: statusColor(order.status), fontWeight: 'bold', textTransform: 'capitalize' }}>
                {order.status}
              </span>
            </div>

            {order.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', padding: '3px 0' }}>
                <span>{item.name} x {item.quantity}</span>
                <span>₹{item.price * item.quantity}</span>
              </div>
            ))}

            <hr />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
              <span>Total</span>
              <span>₹{order.totalAmount}</span>
            </div>
            <p style={{ fontSize: '13px', color: '#888', marginTop: '8px' }}>
              Delivering to: {order.deliveryAddress}
            </p>
          </div>
        ))
      )}
    </div>
  );
}

export default MyOrders;