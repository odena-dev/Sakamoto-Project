import { useState, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Eye, EyeOff } from 'lucide-react';
import GoogleSignIn from '../components/GoogleSignIn';

export default function AccountPage({ register = false }) {
  const { authenticate } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = ['/checkout', '/profile'].includes(params.get('next')) ? params.get('next') : '/profile';
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [visible, setVisible] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await authenticate(
        register ? 'register' : 'login',
        Object.fromEntries(new FormData(event.currentTarget))
      );
      navigate(next, { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }
  async function google(credential) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      await authenticate('google', { credential });
      navigate(next, { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
      submitting.current = false;
    }
  }
  return (
    <section className="container auth-shell">
      <div className="ui-card auth-card">
        <div className="auth-heading">
          <div className="auth-seal" aria-hidden="true">
            <span>坂</span>
          </div>
          <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
          <p>
            {register
              ? 'Save your cart and track your orders.'
              : next === '/checkout'
                ? 'Sign in to continue to checkout.'
                : 'Sign in to your Sakamoto account.'}
          </p>
        </div>
        <form onSubmit={submit} aria-busy={busy}>
          {register && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">
                Full name
              </label>
              <input
                className="form-control"
                id="name"
                name="name"
                required
                maxLength={100}
                autoComplete="name"
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Email address
            </label>
            <input
              className="form-control"
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <div className="password-field">
              <input
                className="form-control"
                id="password"
                name="password"
                type={visible ? 'text' : 'password'}
                required
                minLength={register ? 12 : undefined}
                autoComplete={register ? 'new-password' : 'current-password'}
                aria-describedby={register ? 'password-help' : undefined}
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {register && (
              <small id="password-help">Use at least 12 characters. Verify your email before checkout.</small>
            )}
          </div>
          {error && (
            <p className="ui-message" role="alert">
              {error}
            </p>
          )}
          <button className="btn btn-primary btn-full" disabled={busy}>
            {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
          </button>
        </form>
        <div className="auth-divider">or</div>
        <div className="auth-google" inert={busy}>
          <GoogleSignIn onCredential={google} />
        </div>
        <p className="auth-switch">
          {register ? 'Already have an account?' : 'New to Sakamoto?'}{' '}
          <Link
            className="ui-link"
            to={`${register ? '/login' : '/register'}?next=${encodeURIComponent(next)}`}
          >
            {register ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </div>
    </section>
  );
}
