import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';

const messages = {
  queued: 'Verification email queued. Check your inbox shortly.',
  sent: 'Verification email sent. Check your inbox and spam folder.',
  disabled: 'Verification email delivery is disabled.',
  failed: 'Email delivery failed. Retry later.',
  uncertain: 'Delivery is uncertain. Check your inbox before requesting another link.',
  recipient_not_allowed: 'This address is not enabled as a test recipient.',
  already_verified: 'Your email is already verified.',
};

export default function VerificationNotice({ compact = false }) {
  const { refresh } = useAuth();
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  async function resend() {
    setBusy(true);
    setFeedback(null);
    try {
      const { verificationDelivery } = await authRequest('/auth/resend-verification', { method: 'POST' });
      setFeedback({
        message: messages[verificationDelivery] || 'Verification request completed.',
        error: ['disabled', 'failed', 'recipient_not_allowed', 'uncertain'].includes(verificationDelivery),
      });
    } catch (error) {
      setFeedback({ message: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }
  const Heading = compact ? 'h2' : 'h1';
  return (
    <section className={compact ? 'profile-verify' : 'container auth-shell'}>
      <div className={compact ? 'ui-card' : 'ui-card auth-card auth-heading'}>
        {!compact && (
          <div className="auth-seal">
            <MailCheck aria-hidden="true" />
          </div>
        )}
        <Heading>Verify your email</Heading>
        <p>Follow the link in your email before checkout. Your cart is saved.</p>
        <div className="ui-actions">
          <button className="btn btn-primary" disabled={busy} onClick={resend}>
            {busy ? 'Requesting…' : 'Request verification email'}
          </button>
          <button className="btn btn-secondary" disabled={busy} onClick={refresh}>
            I have verified my email
          </button>
        </div>
        {feedback && (
          <p role={feedback.error ? 'alert' : 'status'} className="ui-message">
            {feedback.message}
          </p>
        )}
      </div>
    </section>
  );
}
