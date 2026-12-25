import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="gd-navbar">
      <div className="gd-container d-flex align-items-center justify-content-between">
        <Link to="/" className="gd-navbar-brand">GOLDEN DREAMERS</Link>
        <div className="d-flex align-items-center gap-1">
          {user ? (
            <>
              {(user.role === 'superadmin' || user.role === 'trainer') && (
                <Link to="/admin" className="gd-nav-link">Admin</Link>
              )}
              <Link to="/dashboard" className="gd-nav-link">Dashboard</Link>
              <button onClick={logout} className="gd-nav-link">Logout</button>
            </>
          ) : (
            <Link to="/login" className="gd-nav-link">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
