import { requestMenu } from '../api/menu';
import { readGuestCart, reconcileCart } from './cartCatalogue';
import { createContext, useContext, useState, useEffect } from 'react';
import { DELIVERY_FEE } from '../data/foodData';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => readGuestCart(localStorage));
  const [catalogueError, setCatalogueError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    requestMenu(undefined, controller.signal).then(menu => {
      setCartItems(items => reconcileCart(items, menu));
    }).catch(() => {
      if (!controller.signal.aborted) setCatalogueError('Menu availability could not be checked. Your cart is saved; retry before ordering.');
    });
    return () => controller.abort();
  }, []);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem('sakamoto_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart to localStorage:', e);
    }
  }, [cartItems]);

  const triggerToast = (message) => {
    setToast(message);
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const addToCart = async (foodItem, quantity = 1) => {
    try {
      const food = await requestMenu(foodItem.id);
      if (!food.available) { triggerToast('This dish is currently unavailable.'); return; }
      const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);
      setCartItems(items => {
        const existing = items.find(item => item.id === food.id);
        return existing
          ? items.map(item => item.id === food.id ? { ...food, quantity: item.quantity + qtyToAdd } : item)
          : [...items, { ...food, quantity: qtyToAdd }];
      });
      triggerToast(`Added ${qtyToAdd}x ${food.name} to cart!`);
    } catch { triggerToast('Could not verify this dish. Please try again.'); }
  };

  const validateCart = async () => {
    try {
      const menu = await requestMenu();
      const checked = reconcileCart(cartItems, menu);
      setCartItems(checked);
      const unavailable = checked.some(item => !item.available);
      const changed = checked.some((item, index) => item.price !== cartItems[index].price);
      const message = unavailable ? 'Remove unavailable dishes before ordering.' : changed ? 'Menu prices changed. Review your updated total, then submit again.' : '';
      setCatalogueError(message);
      return !unavailable && !changed;
    } catch {
      setCatalogueError('Menu availability could not be checked. Your cart is saved; please retry.');
      return false;
    }
  };

  const removeFromCart = (id) => {
    const item = cartItems.find(i => i.id === id);
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
    if (item) {
      triggerToast(`Removed ${item.name} from cart.`);
    }
  };

  const updateQuantity = (id, newQuantity) => {
    const qty = parseInt(newQuantity, 10);
    if (isNaN(qty) || qty <= 0) {
      removeFromCart(id);
      return;
    }

    setCartItems(prevItems =>
      prevItems.map(item =>
        item.id === id ? { ...item, quantity: qty } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  };

  const getItemCount = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  const getTotal = () => {
    const sub = getSubtotal();
    return sub > 0 ? sub + DELIVERY_FEE : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        catalogueError,
        validateCart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getSubtotal,
        getItemCount,
        getTotal,
        deliveryFee: DELIVERY_FEE,
        toast,
        setToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
