import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Mail, UserRound, ReceiptText, ArrowRight } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';
import VerificationNotice from '../components/VerificationNotice';
import Avatar from '../components/Avatar';

export default function ProfilePage() {
  const { user, refresh } = useAuth();
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setFeedback(null);
    try {
      await authRequest('/me', {
        method: 'PATCH',
        body: Object.fromEntries(new FormData(event.currentTarget)),
      });
      await refresh();
      setFeedback({ message: 'Profile saved.' });
    } catch (error) {
      setFeedback({ message: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container customer-page profile-page">
      <p className="ui-kicker">My account</p>
      <h1>Your profile</h1>
      <div className="profile-grid">
        <div className="ui-card profile-summary">
          <Avatar user={user} />
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          {user.emailVerified ? (
            <span className="ui-badge is-positive">
              <BadgeCheck size={16} />
              Email verified
            </span>
          ) : (
            <span className="ui-badge is-waiting">
              <Mail size={16} />
              Email not verified
            </span>
          )}
          <Link className="ui-link" to="/orders">
            <ReceiptText size={18} />
            View orders
            <ArrowRight size={16} />
          </Link>
        </div>
        <form className="ui-card" onSubmit={submit} key={user.id} onChange={() => setFeedback(null)}>
          <h2 className="ui-title">
            <UserRound size={20} />
            Contact details
          </h2>
          <label className="form-group">
            <span className="form-label">Full name</span>
            <input
              className="form-control"
              name="name"
              defaultValue={user.name}
              required
              maxLength={100}
              autoComplete="name"
            />
          </label>
          <label className="form-group">
            <span className="form-label">Phone number</span>
            <input
              className="form-control"
              name="phone"
              type="tel"
              defaultValue={user.phone}
              autoComplete="tel"
            />
          </label>
          {feedback && (
            <p className="ui-message" role={feedback.error ? 'alert' : 'status'}>
              {feedback.message}
            </p>
          )}
          <button className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>
      {!user.emailVerified && <VerificationNotice compact />}
      <p className="profile-note">Your account cart is saved across devices.</p>
    </section>
  );
}
