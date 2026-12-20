import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, MailCheck, MailWarning } from 'lucide-react';
import { authRequest } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

export default function VerifyEmailPage() {
  const { refresh } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const [token, setToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token'));
  const [verified, setVerified] = useState(false);

  async function verify() {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError('');
    window.history.replaceState(null, '', window.location.pathname);
    try {
      await authRequest('/auth/verify-email', { method: 'POST', body: { token: token || '' } });
      await refresh();
      setToken('');
      setVerified(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
      running.current = false;
    }
  }

  return (
    <section className="container auth-shell">
      <div className="ui-card auth-card auth-heading">
        <div className="auth-seal" aria-hidden="true">
          {verified ? <CircleCheck /> : token ? <MailCheck /> : <MailWarning />}
        </div>
        <h1>{verified ? 'Email verified' : 'Confirm your email'}</h1>
        {verified ? (
          <p role="status">Your email is verified. You can continue to checkout.</p>
        ) : (
          <p>
            {token
              ? 'Confirm your email address to finish setting up your account.'
              : 'Open the link in your verification email or request a new one from your profile.'}
          </p>
        )}
        {error && (
          <p role="alert" className="ui-message">
            {error}
          </p>
        )}
        <div className="ui-actions">
          {token && (
            <button className="btn btn-primary" disabled={busy} onClick={verify}>
              {busy ? 'Verifying…' : error ? 'Try again' : 'Verify email'}
            </button>
          )}
          {(!token || error) && !verified && (
            <Link className="ui-link" to="/profile">
              Go to profile
            </Link>
          )}
          <Link className={verified ? 'btn btn-primary' : 'ui-link'} to="/checkout">
            Continue to checkout
          </Link>
        </div>
      </div>
    </section>
  );
}
