// src/components/Login.tsx — FULL FILE: LOGIN PAGE
import { useState } from 'react';
import { authAPI, errorMessage, session } from '../api/api';
import { Navigate, useNavigate } from 'react-router-dom';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (session.token() && session.user()?.role === 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authAPI.login(phone, password);
      const { token, refreshToken, user } = res.data;

      if (user.role !== 'admin') {
        setError('Access denied: Admin only');
        setLoading(false);
        return;
      }

      session.save(token, refreshToken, user);
      navigate('/dashboard', { replace: true });
    } catch (err: any) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a1a, #2d2d2d)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20
    }}>
      <div style={{
        background: '#222',
        padding: 40,
        borderRadius: 16,
        width: 380,
        maxWidth: '100%',
        boxShadow: '0 0 30px rgba(212, 175, 55, 0.3)',
        textAlign: 'center' as const
      }}>
        <h1 style={{
          color: '#D4AF37',
          margin: '0 0 30px 0',
          fontSize: 32,
          fontWeight: 'bold'
        }}>
          PLU ADMIN
        </h1>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="+256..."
            value={phone}
            onChange={e => setPhone(e.target.value)}
            style={inputStyle}
            required
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={inputStyle}
            required
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              ...loginButtonStyle,
              background: loading ? '#999' : '#D4AF37',
              opacity: loading ? 0.7 : 1
            }}
          >
            {loading ? 'Logging in...' : 'LOGIN'}
          </button>
        </form>
        {error && <p style={{ color: '#FF6B6B', marginTop: 20, fontSize: 14 }}>{error}</p>}
        <p style={{ color: '#888', fontSize: 12, marginTop: 20 }}>
          
        </p>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px',
  margin: '12px 0',
  background: '#333',
  border: '1px solid #D4AF37',
  borderRadius: 8,
  color: 'white',
  fontSize: 16
};

const loginButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '16px',
  background: '#D4AF37',
  color: 'black',
  border: 'none',
  borderRadius: 8,
  fontSize: 18,
  fontWeight: 'bold',
  cursor: 'pointer',
  marginTop: 10
};