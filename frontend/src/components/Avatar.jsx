import { useState } from 'react';
import { UserRound } from 'lucide-react';

export default function Avatar({ user }) {
  const [failed, setFailed] = useState('');
  const words = user.name?.trim().split(/\s+/) ?? [];
  const initials = (words.length > 1 ? [words[0], words.at(-1)] : words)
    .map((word) => Array.from(word)[0])
    .join('')
    .toUpperCase();
  const photo = user.picture;
  return (
    <span className="account-avatar" aria-hidden="true">
      {photo?.startsWith('https://') && photo !== failed ? (
        <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setFailed(photo)} />
      ) : (
        initials || <UserRound size={18} />
      )}
    </span>
  );
}
