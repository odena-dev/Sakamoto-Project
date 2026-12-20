import { useState } from 'react';
import { Utensils } from 'lucide-react';

// The original Unsplash URL returns HTML (404). Keep subsequent admin edits authoritative.
const missingTempura =
  'https://images.unsplash.com/photo-1581515282460-013d31e2c608?auto=format&fit=crop&w=800&q=80';

export default function DishImage({ dishId, src, alt, ...props }) {
  const [failed, setFailed] = useState(null);
  const source = dishId === 'ebi-tempura' && src === missingTempura ? '/ebi-tempura.jpg' : src;
  if (!source || failed === source) {
    return (
      <span
        {...props}
        className={`dish-placeholder ${props.className ?? ''}`}
        role="img"
        aria-label={alt ? `${alt} — image unavailable` : 'Image unavailable'}
      >
        <Utensils size={26} aria-hidden="true" />
      </span>
    );
  }
  return <img {...props} key={source} alt={alt} src={source} onError={() => setFailed(source)} />;
}
