import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';
import VerificationNotice from '../components/VerificationNotice';
export default function ProfilePage() {
  const { user, refresh } = useAuth(); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { await authRequest('/me', { method: 'PATCH', body: Object.fromEntries(new FormData(event.currentTarget)) }); await refresh(); setMessage('Profile saved.'); }
    catch (error) { setMessage(error.message); } finally { setBusy(false); }
  }
  return <section className="container" style={{ maxWidth: '640px', padding: '3rem 1.5rem' }}>
    <h1>Your profile</h1><p>Email: {user.email} ({user.emailVerified ? 'Verified' : 'Not verified'})</p>
    <form onSubmit={submit} key={user.id}>
      <label className="form-label">Name<input className="form-control" name="name" defaultValue={user.name} required maxLength={100} /></label>
      <label className="form-label">Phone<input className="form-control" name="phone" defaultValue={user.phone} autoComplete="tel" /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
    </form>{message && <p role="status">{message}</p>}
    {!user.emailVerified && <VerificationNotice compact />}
    <p>Your account cart is saved across devices.</p>
  </section>;
}
