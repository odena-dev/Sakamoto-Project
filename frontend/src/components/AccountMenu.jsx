import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
export default function AccountMenu() {
  const { user, status, logout } = useAuth(); const [error, setError] = useState('');
  if (status === 'loading') return <span>Account…</span>;
  if (!user) return <Link to="/login" style={{ color: 'inherit', whiteSpace: 'nowrap', flexShrink: 0 }}>Sign in</Link>;
  return <details style={{ position: 'relative' }}><summary style={{ cursor: 'pointer' }}>Account</summary>
    <div style={{ position: 'absolute', right: 0, background: '#121212', padding: '1rem', minWidth: '160px', zIndex: 20 }}>
      <p><Link to="/profile" style={{ color: '#fff' }}>Profile</Link></p>
      <p><Link to="/orders" style={{ color: '#fff' }}>Orders</Link></p>
      <button className="btn btn-secondary btn-sm" onClick={async () => { try { await logout(); } catch { setError('Sign out failed. Please retry.'); } }}>Sign out</button>
      {error && <p role="alert">{error}</p>}
    </div></details>;
}
