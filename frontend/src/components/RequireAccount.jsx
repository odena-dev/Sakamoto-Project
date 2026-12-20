import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import VerificationNotice from './VerificationNotice';

export default function RequireAccount({ children, verified = false }) {
  const { user, status, error, refresh } = useAuth();
  const location = useLocation();
  const [checked, setChecked] = useState('');
  const hasUser = Boolean(user);
  const key = `${location.pathname}:${user?.id ?? ''}`;
  useEffect(() => {
    if (!hasUser) return;
    let active = true;
    refresh().then(() => { if (active) setChecked(key); });
    return () => { active = false; };
  }, [key, hasUser, refresh]);
  if (status === 'error') return <div className="container" role="alert"><p>{error}</p><button className="btn btn-secondary" onClick={refresh}>Retry session check</button></div>;
  if (status === 'loading' && (!user || checked !== key)) return <p className="container" role="status">Checking your account…</p>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (checked !== key) return <p className="container" role="status">Checking your account…</p>;
  if (verified && !user.emailVerified) return <VerificationNotice />;
  return <>{status==='loading'&&<p role="status">Checking your account…</p>}<div hidden={status==='loading'}>{children}</div></>;
}
