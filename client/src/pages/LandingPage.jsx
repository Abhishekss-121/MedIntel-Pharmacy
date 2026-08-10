import { Link } from 'react-router-dom';

function LandingPage() {
  const features = [
    { title: 'Read any prescription', text: 'Snap a photo or upload a PDF — clear print or a doctor\'s handwriting — and we find the matching medicines in your cart.' },
    { title: 'Never miss a dose', text: 'Set a reminder once. We email you the moment it\'s time to take your next dose.' },
    { title: 'Catch risky combinations', text: 'Before checkout, we check your cart for medicines that shouldn\'t be taken together.' },
    { title: 'Ask, by text or voice', text: 'Get uses, side effects, and pricing for any medicine — type your question or just speak it.' }
  ];

  return (
    <div style={{ fontFamily: "'Inter', sans-serif", color: '#1c2924', backgroundColor: '#faf9f5', minHeight: '100vh' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap');
        .mi-display { font-family: 'Fraunces', serif; }
        .mi-cta:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(11,110,79,0.25); }
        .mi-cta-outline:hover { background-color: #eef5f0; }
        .mi-feature:hover { border-color: #0b6e4f; }
      `}</style>

      {/* Nav */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 40px', borderBottom: '1px solid #e5e0d5'
      }}>
        <div className="mi-display" style={{ fontSize: '22px', fontWeight: 700, color: '#073d2c' }}>
          MedIntel Pharmacy
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/login" className="mi-cta-outline" style={{
            padding: '9px 20px', borderRadius: '8px', border: '1px solid #0b6e4f',
            color: '#0b6e4f', textDecoration: 'none', fontWeight: 500, fontSize: '14px',
            transition: 'background-color 0.15s'
          }}>
            Log in
          </Link>
          <Link to="/register" className="mi-cta" style={{
            padding: '9px 20px', borderRadius: '8px', backgroundColor: '#0b6e4f',
            color: 'white', textDecoration: 'none', fontWeight: 500, fontSize: '14px',
            transition: 'all 0.15s'
          }}>
            Get started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{ position: 'relative', overflow: 'hidden', padding: '90px 40px 70px', textAlign: 'center' }}>
        {/* Watermark cross */}
        <div style={{
          position: 'absolute', top: '-60px', left: '50%', transform: 'translateX(-50%) rotate(8deg)',
          width: '380px', height: '380px', opacity: 0.06, pointerEvents: 'none'
        }}>
          <svg viewBox="0 0 100 100" fill="#0b6e4f">
            <rect x="40" y="0" width="20" height="100" rx="6" />
            <rect x="0" y="40" width="100" height="20" rx="6" />
          </svg>
        </div>

        <div style={{ position: 'relative', maxWidth: '720px', margin: '0 auto' }}>
          <span style={{
            display: 'inline-block', padding: '6px 14px', borderRadius: '20px',
            backgroundColor: '#eef5f0', color: '#0b6e4f', fontSize: '13px', fontWeight: 600,
            marginBottom: '24px', letterSpacing: '0.02em'
          }}>
            AI-based pharmacy management
          </span>

          <h1 className="mi-display" style={{
            fontSize: '48px', lineHeight: 1.15, fontWeight: 700, color: '#073d2c', margin: '0 0 24px'
          }}>
            Your prescription, read and understood in seconds.
          </h1>

          <div style={{ fontSize: '16px', lineHeight: 1.8, color: '#3f4c46', textAlign: 'left', maxWidth: '580px', margin: '0 auto 36px' }}>
            <p style={{ margin: '0 0 12px' }}>
              MedIntel is a pharmacy platform built around one problem: prescriptions are hard to read, and pharmacy visits take time you don't have.
            </p>
            <p style={{ margin: '0 0 12px' }}>
              Upload a photo or PDF of any prescription — typed or handwritten — and our OCR and NLP engine identifies the medicines and checks what's in stock.
            </p>
            <p style={{ margin: 0 }}>
              Add them to your cart, get warned about risky combinations before you pay, and set reminders so doses are never missed. An assistant is always a click or a word away if you have questions.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center' }}>
            <Link to="/register" className="mi-cta" style={{
              padding: '13px 28px', borderRadius: '8px', backgroundColor: '#0b6e4f',
              color: 'white', textDecoration: 'none', fontWeight: 600, fontSize: '15px',
              transition: 'all 0.15s'
            }}>
              Create free account
            </Link>
            <Link to="/login" className="mi-cta-outline" style={{
              padding: '13px 28px', borderRadius: '8px', border: '1px solid #d8d2c2',
              color: '#3f4c46', textDecoration: 'none', fontWeight: 600, fontSize: '15px',
              transition: 'background-color 0.15s'
            }}>
              I have an account
            </Link>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={{ backgroundColor: '#eef5f0', padding: '60px 40px' }}>
        <div style={{
          maxWidth: '1000px', margin: '0 auto', display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px'
        }}>
          {features.map((f, i) => (
            <div key={i} className="mi-feature" style={{
              backgroundColor: '#faf9f5', border: '1px solid #e5e0d5', borderRadius: '12px',
              padding: '24px', transition: 'border-color 0.15s'
            }}>
              <h3 className="mi-display" style={{ fontSize: '17px', fontWeight: 600, color: '#073d2c', margin: '0 0 8px' }}>
                {f.title}
              </h3>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#3f4c46', margin: 0 }}>
                {f.text}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer strip */}
      <div style={{ padding: '30px 40px', textAlign: 'center', fontSize: '13px', color: '#8a8375' }}>
        MedIntel Pharmacy — built for VTU Phase-2, Dept. of ISE, BIET Davanagere
      </div>
    </div>
  );
}

export default LandingPage;