import { requestMenu } from '../api/menu';
import { authRequest } from '../api/auth';
import { reconcileCart } from './cartCatalogue';
import { guestLock, guestRecord, visibleGuest, storeGuestChange } from './guestStore';
import { AccountCart } from './accountCart';
import { CartContext } from '../hooks/useCart';
import { useState, useEffect, useRef } from 'react';
import { DELIVERY_FEE } from '../data/foodData';

export const CartProvider = ({ children, accountId, authReady = true }) => {
  const [cartItems, setCartItems] = useState(() => {
    if (accountId || !authReady) return [];
    try { return visibleGuest(guestRecord(localStorage)); } catch { return []; }
  });
  const [catalogueError, setCatalogueError] = useState('');
  const [syncing, setSyncing] = useState(Boolean(accountId) || !authReady);
  const [toast, setToast] = useState(null);
  const controller = useRef(null);
  const epoch = useRef(0);
  const timer = useRef();
  const guestQueue = useRef(Promise.resolve());
  function triggerToast(message) {
    setToast(message); clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 4000);
  }
  useEffect(() => {
    if (!authReady) return;
    const generation = ++epoch.current;
    let active = true;
    const notify = message => { if (active) triggerToast(message); };
    const cart = accountId ? new AccountCart({accountId,request:authRequest,storage:localStorage,notify,changed:items=>{if(active)setCartItems(items);}}) : null;
    controller.current = cart;
    const refresh = async () => {
      try {
        if (accountId) {
          await cart.initialize();
        } else if (visibleGuest(guestRecord(localStorage)).length) {
          const menu = await requestMenu();
          if (active) {
            const items = await guestLock(()=>storeGuestChange(localStorage,current=>reconcileCart(current,menu)));
            if(active)setCartItems(items);
          }
        } else if (active) {
          setCartItems(current => current.length ? [] : current);
        }
        if(active){setCatalogueError('');setSyncing(false);}
      } catch(error) { if(active){setCatalogueError(error.message || 'Cart synchronization failed. Your saved cart is retained.');setSyncing(false);} }
    };
    refresh();
    const onFocus=()=>{ if(active && !controller.current?.busy) { setSyncing(true); refresh(); } };
    const onStorage=event=>{if(event.key==='sakamoto_cart' && !accountId){try{setCartItems(visibleGuest(guestRecord(localStorage)));}catch{/* Preserve the displayed guest copy. */}}};
    window.addEventListener('focus',onFocus);window.addEventListener('storage',onStorage);
    return ()=>{active=false;epoch.current=generation+1;controller.current?.close();clearTimeout(timer.current);window.removeEventListener('focus',onFocus);window.removeEventListener('storage',onStorage);};
  },[accountId,authReady]);
  async function refreshCart() {
    if(!authReady)return false;
    setSyncing(true);
    try {
      if(accountId){await controller.current.initialize();}
      else {const menu=await requestMenu();setCartItems(await guestLock(()=>storeGuestChange(localStorage,current=>reconcileCart(current,menu))));}
      setCatalogueError('');return true;
    }catch(error){setCatalogueError(error.message);return false;}finally{setSyncing(false);}
  }
  async function changeCart(change) {
    const generation=epoch.current;
    if(syncing||!authReady||catalogueError){triggerToast('Retry cart synchronization before making changes.');return false;}
    setSyncing(true);
    try {
      let adjusted=false;
      if(accountId) {
        const result=await controller.current.run(change);
        adjusted=result.adjustments.length>0;
      }
      else {
        const action=guestQueue.current.then(()=>guestLock(()=>storeGuestChange(localStorage,change)));
        guestQueue.current=action.catch(()=>{});
        const items=await action;if(epoch.current===generation)setCartItems(items);
      }
      return {adjusted};
    }catch(error){if(epoch.current===generation)setCatalogueError(error.message);return false;}
    finally{if(epoch.current===generation)setSyncing(Boolean(controller.current?.busy));}
  }
  const addToCart=async(foodItem,quantity=1)=>{
    const generation=epoch.current;
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999){triggerToast('Choose a quantity from 1 to 999.');return;}
    try{
      const food=await requestMenu(foodItem.id);
      if(epoch.current!==generation)return;
      if(!food.available){triggerToast('This dish is currently unavailable.');return;}
      const saved=await changeCart(items=>{
        const existing=items.find(item=>item.id===food.id);
        if((existing?.quantity??0)+quantity>999)throw new Error('Quantity cannot exceed 999.');
        return existing?items.map(item=>item.id===food.id?{...food,quantity:item.quantity+quantity}:item):[...items,{...food,quantity}];
      });
      if(saved && !saved.adjusted && epoch.current===generation)triggerToast(`Added ${quantity}x ${food.name} to cart!`);
    }catch(error){if(epoch.current===generation)triggerToast(error.message);}
  };
  const removeFromCart=async id=>{
    const generation=epoch.current;
    const item=cartItems.find(item=>item.id===id);
    const saved=await changeCart(items=>items.filter(item=>item.id!==id));
    if(saved && !saved.adjusted && item && epoch.current===generation)triggerToast(`Removed ${item.name} from cart.`);
  };
  const updateQuantity=(id,quantity)=>{
    if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999){triggerToast('Choose a quantity from 1 to 999.');return;}
    return changeCart(items=>items.map(item=>item.id===id?{...item,quantity}:item));
  };
  const clearCart=()=>changeCart(()=>[]);
  const validateCart=async()=>{
    if(syncing||catalogueError){triggerToast('Retry cart synchronization first.');return false;}
    const before = JSON.stringify(cartItems.map(item=>[item.id,item.quantity,item.price]));
    const success = await refreshCart();
    if (accountId && success && before !== JSON.stringify(controller.current.items().map(item=>[item.id,item.quantity,item.price]))) {
      setCatalogueError('Your cart was updated. Review it before continuing.');
      return false;
    }
    return success ? {revision:controller.current?.cart?.revision} : false;
  };
  // Hide the previous cart while rechecking a possibly changed browser session.
  const visibleItems=authReady?cartItems:[];
  const getSubtotal=()=>visibleItems.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const getItemCount=()=>visibleItems.reduce((sum,item)=>sum+item.quantity,0);
  const getTotal=()=>getSubtotal()>0?getSubtotal()+DELIVERY_FEE:0;
  return <CartContext.Provider value={{cartItems:visibleItems,catalogueError,syncing:syncing||!authReady,refreshCart,validateCart,addToCart,removeFromCart,updateQuantity,clearCart,getSubtotal,getItemCount,getTotal,deliveryFee:DELIVERY_FEE,toast,setToast}}>{children}</CartContext.Provider>;
};
