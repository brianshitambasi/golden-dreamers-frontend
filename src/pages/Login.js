import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'superadmin' || user.role === 'trainer') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gd-page">
      <Navbar />
      <div className="gd-auth-page">
        <div className="gd-auth-card">
          <h1 className="gd-auth-title">Login</h1>
          <p className="gd-auth-sub">Access your Golden Dreamers dashboard.</p>
          <form onSubmit={submit}>
            <label className="gd-label">Email</label>
            <input className="gd-input" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            <label className="gd-label">Password</label>
            <input className="gd-input" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" />
            {error && <p style={{ color: '#F87171', marginTop: 12, fontSize: '0.85rem' }}>{error}</p>}
            <button type="submit" className="gd-cta-btn" disabled={loading} style={{ marginTop: 20, width: '100%' }}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          <p style={{ marginTop: 20, fontSize: '0.85rem', color: '#8892A6', textAlign: 'center' }}>
            Don't have access yet? <Link to="/" className="gd-auth-link">Get started</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
