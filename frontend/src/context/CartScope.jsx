import { useAuth } from '../hooks/useAuth';
import { CartProvider } from './CartContext';
export default function CartScope({ children }) {
  const { user, status } = useAuth();
  const ready = status === 'ready';
  // Only identity changes remount the scope; a focus check should preserve page filters/forms.
  return <CartProvider key={user?.id ?? 'guest'} accountId={user?.id} authReady={ready}>{children}</CartProvider>;
}
