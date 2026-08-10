import { useEffect, useState } from 'react';
import API from '../api/axios';
import { Link, useNavigate } from 'react-router-dom';

function AdminPanel() {
  const [medicines, setMedicines] = useState([]);
  const [message, setMessage] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    description: '',
    manufacturer: '',
    category: '',
    price: '',
    stock: '',
    requiresPrescription: false
  });
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      alert('Admin access only');
      navigate('/');
      return;
    }
    fetchMedicines(page);
  }, [page]);

  const fetchMedicines = async (pageNum) => {
    try {
      const res = await API.get(`/medicines?page=${pageNum}&limit=50`);
      setMedicines(res.data.medicines);
      setTotalPages(res.data.totalPages);
      setTotalCount(res.data.totalCount);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await API.post('/medicines/add', form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Medicine added successfully');
      setForm({
        name: '', dosage: '', description: '', manufacturer: '', category: '',
        price: '', stock: '', requiresPrescription: false
      });
      fetchMedicines(page);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Link to="/">&larr; Back to Store</Link>
      <h2>Admin Panel — Manage Medicines</h2>

      <form onSubmit={handleSubmit} style={{
        border: '1px solid #e0e0e0',
        borderRadius: '10px',
        padding: '20px',
        marginBottom: '30px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '12px'
      }}>
        <input name="name" placeholder="Medicine Name" value={form.name} onChange={handleChange} required style={{ padding: '10px' }} />
        <input name="dosage" placeholder="Dosage (e.g. 500mg)" value={form.dosage} onChange={handleChange} style={{ padding: '10px' }} />
        <input name="manufacturer" placeholder="Manufacturer" value={form.manufacturer} onChange={handleChange} style={{ padding: '10px' }} />
        <input name="category" placeholder="Category" value={form.category} onChange={handleChange} style={{ padding: '10px' }} />
        <input name="price" type="number" placeholder="Price" value={form.price} onChange={handleChange} required style={{ padding: '10px' }} />
        <input name="stock" type="number" placeholder="Stock Quantity" value={form.stock} onChange={handleChange} required style={{ padding: '10px' }} />
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input type="checkbox" name="requiresPrescription" checked={form.requiresPrescription} onChange={handleChange} />
          Requires Prescription
        </label>
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          style={{ gridColumn: 'span 2', padding: '10px' }}
          rows={2}
        />
        <button type="submit" style={{
          gridColumn: 'span 2',
          padding: '12px',
          backgroundColor: '#0b6e4f',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer'
        }}>
          Add Medicine
        </button>
      </form>

      {message && <p>{message}</p>}

      <h3>Current Inventory ({totalCount} total)</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #ddd', textAlign: 'left' }}>
            <th style={{ padding: '8px' }}>Name</th>
            <th style={{ padding: '8px' }}>Dosage</th>
            <th style={{ padding: '8px' }}>Category</th>
            <th style={{ padding: '8px' }}>Price</th>
            <th style={{ padding: '8px' }}>Stock</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((med) => (
            <tr key={med._id} style={{ borderBottom: '1px solid #eee' }}>
              <td style={{ padding: '8px' }}>{med.name}</td>
              <td style={{ padding: '8px' }}>{med.dosage}</td>
              <td style={{ padding: '8px' }}>{med.category}</td>
              <td style={{ padding: '8px' }}>₹{med.price}</td>
              <td style={{ padding: '8px', color: med.stock > 0 ? 'green' : 'red' }}>{med.stock}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '20px' }}>
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            style={{ padding: '8px 16px', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
          >
            Previous
          </button>
          <span style={{ padding: '8px 12px' }}>Page {page} of {totalPages}</span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            style={{ padding: '8px 16px', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminPanel;