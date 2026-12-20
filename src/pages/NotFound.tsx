import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui', gap: 8 }}>
      <h1 style={{ fontSize: 64, margin: 0, color: '#4CAF50' }}>404</h1>
      <p style={{ color: '#666' }}>That page doesn’t exist.</p>
      <Link to="/dashboard" style={{ color: '#000', background: '#FFD400', padding: '8px 18px', borderRadius: 20, textDecoration: 'none', fontWeight: 'bold' }}>
        Back to dashboard
      </Link>
    </div>
  );
}
