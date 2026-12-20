import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronDown, LogOut, ReceiptText, Store, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Avatar from './Avatar';

export default function AccountMenu({ closeDrawer }) {
  const { user, status, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const root = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, [open]);

  function navigate(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      trigger.current.focus();
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    closeDrawer();
    setOpen(true);
    const items = [...panel.current.querySelectorAll('a, button:not(:disabled)')];
    const delta = event.key === 'ArrowDown' ? 1 : -1;
    const current = items.indexOf(document.activeElement);
    const index =
      current < 0 && delta < 0 ? items.length - 1 : (current + delta + items.length) % items.length;
    requestAnimationFrame(() => items[index]?.focus());
  }

  async function signOut() {
    setBusy(true);
    setError('');
    try {
      await logout();
    } catch {
      setError('Sign out failed. Please retry.');
    } finally {
      setBusy(false);
    }
  }

  if (status === 'loading')
    return (
      <span className="account-trigger" role="status" aria-label="Checking account">
        <UserRound size={20} />
      </span>
    );
  if (!user)
    return (
      <Link className="account-trigger" to="/login" aria-label="Sign in">
        <UserRound size={19} />
        <span className="account-name">Sign in</span>
      </Link>
    );

  return (
    <div className="account-menu" ref={root} onKeyDown={navigate}>
      <button
        ref={trigger}
        className="account-trigger"
        aria-label={`Account for ${user.name}`}
        aria-expanded={open}
        aria-controls="account-options"
        onClick={() => {
          closeDrawer();
          setOpen(!open);
        }}
      >
        <Avatar user={user} />
        <span className="account-name">{user.name?.trim().split(/\s+/)[0] || 'Account'}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="account-options" hidden={!open} className="account-panel" ref={panel}>
        <div className="account-identity">
          <Avatar user={user} />
          <div>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </div>
        </div>
        <NavLink to="/profile">
          <UserRound size={18} />
          Profile
        </NavLink>
        <NavLink to="/orders">
          <ReceiptText size={18} />
          Orders
        </NavLink>
        {user.role === 'admin' && (
          <NavLink to="/admin">
            <Store size={18} />
            Manage menu
          </NavLink>
        )}
        <button type="button" disabled={busy} onClick={signOut}>
          <LogOut size={18} />
          {busy ? 'Signing out…' : 'Sign out'}
        </button>
        {error && (
          <p className="ui-message" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
