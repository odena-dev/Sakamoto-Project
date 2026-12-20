import { useCallback, useEffect, useRef, useState } from 'react';
import { AuthContext } from './authContext';
import { authRequest,invalidateIdentity } from '../api/auth';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const generation = useRef(0);
  const changingAccount = useRef(false);
  const refresh = useCallback(async () => {
    if (changingAccount.current) return;
    const version = ++generation.current;
    try {
      const result = await authRequest('/me');
      if (version !== generation.current) return;
      setUser(result.user); setStatus('ready'); setError('');
    } catch (failure) {
      if (version !== generation.current) return;
      if (failure.status === 401) { setUser(null); setStatus('ready'); setError(''); }
      else { setStatus('error'); setError('Could not check your session. Please retry.'); }
    }
  }, []);
  useEffect(() => { let active = true;
    const version = ++generation.current;
    authRequest('/me').then(result => { if (active && version === generation.current) { setUser(result.user); setStatus('ready'); } }).catch(failure => {
      if (active && version === generation.current) { setStatus(failure.status === 401 ? 'ready' : 'error'); if (failure.status !== 401) setError('Could not check your session. Please retry.'); }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    let pending = false;let lastCheck=0;
    const check = async () => {
      if (pending || document.hidden || changingAccount.current) return;
      const version = ++generation.current;
      if(Date.now()-lastCheck<750)return;lastCheck=Date.now();
      invalidateIdentity();pending = true;
      setStatus('loading');
      try {
        const result = await authRequest('/me');
        if (active && version === generation.current) { setUser(result.user); setStatus('ready'); setError(''); }
      } catch (failure) {
        if (active && version === generation.current) { setUser(null); setStatus(failure.status === 401 ? 'ready' : 'error'); if(failure.status !== 401)setError('Could not check your session. Please retry.'); }
      } finally { pending = false; }
    };
    const storage = event => { if(event.key === 'sakamoto_auth_event')check(); };
    window.addEventListener('focus',check); document.addEventListener('visibilitychange',check); window.addEventListener('storage',storage);
    return () => { active = false;window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);window.removeEventListener('storage',storage); };
  }, []);
  function announceAccountChange() {
    try { localStorage.setItem('sakamoto_auth_event', crypto.randomUUID()); } catch { /* Focus revalidation still isolates accounts when browser storage is unavailable. */ }
  }
  async function authenticate(kind, body) {
    changingAccount.current = true;
    ++generation.current;
    try {
      const result = await authRequest(`/auth/${kind}`, { method: 'POST', body });
      setUser(result.user); setStatus('ready'); setError('');
      announceAccountChange();
      return result;
    } finally { changingAccount.current = false; }
  }
  async function logout() {
    changingAccount.current = true;
    ++generation.current;
    try {
      await authRequest('/auth/logout', { method: 'POST' });
      setUser(null); setStatus('ready');
      announceAccountChange();
    } finally { changingAccount.current = false; }
  }
  return <AuthContext.Provider value={{ user, status, error, refresh, authenticate, logout }}>{children}</AuthContext.Provider>;
}
