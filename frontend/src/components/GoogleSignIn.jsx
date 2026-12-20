import { useEffect, useRef, useState } from 'react';
export default function GoogleSignIn({ onCredential }) {
  const [unavailable, setUnavailable] = useState(false);
  const target = useRef(null); const callback = useRef(onCredential);
  useEffect(() => { callback.current = onCredential; }, [onCredential]);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!clientId) return;
    let active = true;
    function render() {
      if (!active || !window.google?.accounts?.id || !target.current) return;
      window.google.accounts.id.initialize({ client_id: clientId, callback: result => callback.current(result.credential) });
      window.google.accounts.id.renderButton(target.current, { theme: 'outline', size: 'large' });
    }
    function failed() { if (active) setUnavailable(true); }
    let script = document.getElementById('google-identity');
    if (!script) { script = document.createElement('script'); script.id = 'google-identity'; script.src = 'https://accounts.google.com/gsi/client'; script.async = true; document.head.appendChild(script); }
    script.addEventListener('load', render);
    script.addEventListener('error', failed);
    render();
    return () => { active = false; script.removeEventListener('load', render); script.removeEventListener('error', failed); };
  }, [clientId]);
  return clientId && !unavailable ? <div ref={target} /> : <p>Google sign-in is currently unavailable.</p>;
}
