import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authRequest } from '../api/auth';
import { useAuth } from '../hooks/useAuth';
export default function VerifyEmailPage() {
  const { refresh } = useAuth(); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function verify() {
    setBusy(true);
    const token = new URLSearchParams(window.location.hash.slice(1)).get('token');
    window.history.replaceState(null, '', window.location.pathname);
    try { await authRequest('/auth/verify-email', { method: 'POST', body: { token: token || '' } }); await refresh(); setMessage('Email verified. You can continue to checkout.'); }
    catch (error) { setMessage(error.message); } finally { setBusy(false); }
  }
  return <section className="container" style={{ padding: '3rem 1.5rem', minHeight: '60vh' }}><h1>Confirm your email</h1>
    <button className="btn btn-primary" disabled={busy || Boolean(message)} onClick={verify}>Verify email</button>
    {message && <p role="status">{message}</p>}<p><Link to="/checkout">Continue to checkout</Link></p></section>;
}
