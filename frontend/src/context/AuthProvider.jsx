import { useCallback, useEffect, useState } from 'react';
import { AuthContext } from './authContext';
import { authRequest } from '../api/auth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    try {
      const result = await authRequest('/me');
      setUser(result.user); setStatus('ready'); setError('');
    } catch (failure) {
      if (failure.status === 401) { setUser(null); setStatus('ready'); setError(''); }
      else { setStatus('error'); setError('Could not check your session. Please retry.'); }
    }
  }, []);
  useEffect(() => { let active = true;
    authRequest('/me').then(result => { if (active) { setUser(result.user); setStatus('ready'); } }).catch(failure => {
      if (active) { setStatus(failure.status === 401 ? 'ready' : 'error'); if (failure.status !== 401) setError('Could not check your session. Please retry.'); }
    });
    return () => { active = false; };
  }, []);
  async function authenticate(kind, body) {
    const result = await authRequest(`/auth/${kind}`, { method: 'POST', body });
    setUser(result.user); setStatus('ready'); setError('');
    return result;
  }
  async function logout() {
    await authRequest('/auth/logout', { method: 'POST' });
    setUser(null); setStatus('ready');
  }
  return <AuthContext.Provider value={{ user, status, error, refresh, authenticate, logout }}>{children}</AuthContext.Provider>;
}
