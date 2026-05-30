import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div>
      <nav
        style={{
          display: 'flex',
          gap: '1rem',
          padding: '1rem',
          background: '#f5f5f5',
          borderBottom: '1px solid #ddd',
          marginBottom: '1rem',
        }}
      >
        <Link to="/">Home</Link>
        {user ? (
          <>
            <Link to="/extract">Extract</Link>
            <Link to="/wallet">Wallet</Link>
            {user.role === 'admin' && (
              <>
                <Link to="/admin/reports">Reports</Link>
                <Link to="/admin/upload">Upload</Link>
              </>
            )}
            <span style={{ marginLeft: 'auto' }}>
              {user.email} ({user.role})
              <button onClick={handleLogout} style={{ marginLeft: '0.5rem' }}>
                Logout
              </button>
            </span>
          </>
        ) : (
          <span style={{ marginLeft: 'auto' }}>
            <Link to="/login">Login</Link>
            <Link to="/register" style={{ marginLeft: '0.5rem' }}>
              Register
            </Link>
          </span>
        )}
      </nav>
      <main style={{ padding: '0 1rem' }}>
        <Outlet />
      </main>
    </div>
  );
}
