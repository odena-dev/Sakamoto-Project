import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { authRequest } from '../api/auth';
export default function VerificationNotice({ compact = false }) {
  const { refresh } = useAuth(); const [message, setMessage] = useState('');
  async function resend() {
    try {
      const result = await authRequest('/auth/resend-verification', { method: 'POST' });
      setMessage(result.verificationDelivery === 'disabled' ? 'Verification emails are not available yet. Your account remains unverified.' : 'Verification request completed.');
    } catch (error) { setMessage(error.message); }
  }
  const Heading = compact ? 'h2' : 'h1';
  return <section className="container" style={{ padding: compact ? '1.5rem 0' : '3rem 1.5rem', minHeight: compact ? 'auto' : '60vh' }}>
    <Heading>Verify your email</Heading><p>Verify your email before checkout. Your guest cart is saved.</p>
    <button className="btn btn-primary" onClick={resend}>Request verification email</button>{' '}
    <button className="btn btn-secondary" onClick={refresh}>I have verified my email</button>
    {message && <p role="status">{message}</p>}
  </section>;
}
