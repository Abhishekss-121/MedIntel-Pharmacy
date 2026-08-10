import { useState } from 'react';
import API from '../api/axios';
import { useCart } from '../context/CartContext';
import { Link } from 'react-router-dom';

function PrescriptionUpload() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('');
  const [addedIds, setAddedIds] = useState(new Set());
  const { addToCart, cartCount } = useCart();

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      if (selected.type === 'application/pdf') {
        setPreview(null);
      } else {
        setPreview(URL.createObjectURL(selected));
      }
      setResult(null);
      setMessage('');
      setAddedIds(new Set());
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('Please select or capture a prescription image or PDF first');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('prescription', file);

      const res = await API.post('/prescriptions/upload', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });

      setResult(res.data);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Something went wrong processing the prescription');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (med) => {
    addToCart(med);
    setAddedIds((prev) => new Set(prev).add(med._id));
  };

  return (
    <div style={{ maxWidth: '700px', margin: '0 auto', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to="/">&larr; Back to Store</Link>
        <Link to="/cart">Cart ({cartCount})</Link>
      </div>

      <h2>Upload Prescription</h2>
      <p style={{ color: '#666' }}>
        Upload a photo (JPG/PNG) or PDF of your prescription. Our system will read it automatically and find matching medicines.
      </p>

      <div style={{
        border: '2px dashed #ccc',
        borderRadius: '10px',
        padding: '30px',
        textAlign: 'center',
        marginBottom: '20px'
      }}>
        <input
          type="file"
          accept="image/*,.pdf"
          capture="environment"
          onChange={handleFileChange}
          style={{ marginBottom: '15px' }}
        />
        <p style={{ fontSize: '13px', color: '#999' }}>
          On mobile, this will offer to open your camera directly. PDFs are also supported.
        </p>

        {preview && (
          <img src={preview} alt="Prescription preview" style={{ maxWidth: '100%', maxHeight: '300px', marginTop: '15px', borderRadius: '8px' }} />
        )}

        {file && file.type === 'application/pdf' && (
          <p style={{ marginTop: '15px', fontWeight: 'bold' }}>📄 {file.name}</p>
        )}
      </div>

      <button
        onClick={handleUpload}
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
        {loading ? 'Processing prescription (this may take a moment)...' : 'Analyze Prescription'}
      </button>

      {message && <p style={{ color: 'red', marginTop: '15px' }}>{message}</p>}

      {result && (
        <div style={{ marginTop: '25px' }}>
          <h3>Extracted Text</h3>
          <pre style={{
            backgroundColor: '#f5f5f5',
            padding: '15px',
            borderRadius: '8px',
            whiteSpace: 'pre-wrap',
            fontSize: '13px'
          }}>
            {result.extractedText || 'No readable text found'}
          </pre>

          <h3>Matched Medicines</h3>
          {result.matchedMedicines.length === 0 ? (
            <p>No matching medicines found in our database. Try a clearer image.</p>
          ) : (
            result.matchedMedicines.map((med) => {
              const isAdded = addedIds.has(med._id);
              return (
                <div key={med._id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid #e0e0e0',
                  borderRadius: '8px',
                  padding: '12px',
                  marginBottom: '10px'
                }}>
                  <div>
                    <strong>{med.name}</strong>
                    <p style={{ margin: '2px 0', fontSize: '13px', color: '#666' }}>{med.dosage} — ₹{med.price}</p>
                  </div>
                  <button
                    onClick={() => handleAddToCart(med)}
                    disabled={med.stock === 0}
                    style={{
                      padding: '8px 16px',
                      backgroundColor: isAdded ? '#28a745' : (med.stock === 0 ? '#ccc' : '#0b6e4f'),
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: med.stock === 0 ? 'not-allowed' : 'pointer',
                      minWidth: '110px'
                    }}
                  >
                    {isAdded ? 'Added ✓' : 'Add to Cart'}
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default PrescriptionUpload;