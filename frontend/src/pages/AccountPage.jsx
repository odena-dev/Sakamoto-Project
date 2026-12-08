import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import GoogleSignIn from '../components/GoogleSignIn';

export default function AccountPage({ register = false }) {
  const { authenticate } = useAuth(); const navigate = useNavigate(); const [params] = useSearchParams();
  const next = ['/checkout','/profile'].includes(params.get('next')) ? params.get('next') : '/profile';
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError('');
    try { await authenticate(register ? 'register' : 'login', Object.fromEntries(new FormData(event.currentTarget))); navigate(next, { replace: true }); }
    catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  async function google(credential) {
    if (busy) return; setBusy(true); setError('');
    try { await authenticate('google', { credential }); navigate(next, { replace: true }); }
    catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }
  return <section className="container" style={{ maxWidth: '520px', padding: '3rem 1.5rem', minHeight: '70vh' }}>
    <h1>{register ? 'Create your account' : 'Welcome back'}</h1><p>Japanese Kitchen &amp; Dining</p>
    <form onSubmit={submit}>
      {register && <label className="form-label">Name<input className="form-control" name="name" required maxLength={100} autoComplete="name" /></label>}
      <label className="form-label">Email<input className="form-control" name="email" type="email" required autoComplete="email" /></label>
      <label className="form-label">Password<input className="form-control" name="password" type="password" required minLength={register ? 12 : undefined} autoComplete={register ? 'new-password' : 'current-password'} /></label>
      {register && <p>Use at least 12 characters. Email verification is required before checkout.</p>}
      {error && <p role="alert">{error}</p>}
      <button className="btn btn-primary btn-full" disabled={busy}>{busy ? 'Please wait…' : register ? 'Register' : 'Sign in'}</button>
    </form>
    <div style={{ margin: '1.5rem 0' }}><GoogleSignIn onCredential={google} /></div>
    <Link to={`${register ? '/login' : '/register'}?next=${encodeURIComponent(next)}`}>{register ? 'Already registered? Sign in' : 'Create an account'}</Link>
  </section>;
}
