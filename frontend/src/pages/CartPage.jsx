import DishImage from "../components/DishImage";
import { Link } from 'react-router-dom';
import { Trash2, ArrowLeft, ArrowRight, ShoppingBag, Utensils } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../data/foodData';
import QuantitySelector from '../components/QuantitySelector';

export default function CartPage() {
  const {
    catalogueError,
    cartItems,
    syncing,
    refreshCart,
    updateQuantity,
    removeFromCart,
    getSubtotal,
    deliveryFee,
    getTotal
  } = useCart();

  const subtotal = getSubtotal();
  const total = getTotal();

  if (syncing && cartItems.length === 0) return <p className="container" role="status">Synchronizing your cart…</p>;
  if (catalogueError && cartItems.length === 0) return <div className="container" role="alert"><p>{catalogueError}</p><button className="btn btn-secondary" onClick={refreshCart}>Retry cart sync</button></div>;
  if (cartItems.length === 0) {
    return (
      <div style={{ backgroundColor: '#FAF7F2', minHeight: '80vh', padding: '5rem 0' }}>
        <div className="container" style={{ textAlign: 'center', maxWidth: '500px' }}>
          <div style={{
            width: '80px',
            height: '80px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E8E2D8',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem auto',
            color: '#C8102E'
          }}>
            <ShoppingBag size={36} />
          </div>
          <h1 style={{ fontSize: '2rem', fontFamily: "'Cinzel', serif", marginBottom: '1rem', color: '#121212' }}>
            Your Cart is Empty
          </h1>
          <p style={{ color: '#666666', lineHeight: 1.6, marginBottom: '2rem' }}>
            Looks like you haven't added any Japanese delicacies to your order yet. Explore our menu to discover your next favourite meal.
          </p>
          <Link to="/menu" className="btn btn-primary" style={{ padding: '0.9rem 2rem' }}>
            <Utensils size={16} />
            <span>Explore Menu & Order</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {catalogueError && <p role="alert">{catalogueError} <button className="btn btn-secondary btn-sm" onClick={refreshCart}>Retry menu check</button></p>}
        {syncing && <p role="status">Saving cart…</p>}
        {/* Header */}
        <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#C8102E', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.3rem' }}>
              Your Order Selection
            </div>
            <h1 style={{ fontSize: '2.2rem', fontFamily: "'Cinzel', serif", color: '#121212' }}>
              Shopping Cart
            </h1>
          </div>
          <Link to="/menu" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#666666', fontWeight: 600, fontSize: '0.9rem' }}>
            <ArrowLeft size={16} />
            <span>Add More Items</span>
          </Link>
        </div>

        {/* Layout Grid: Item List + Summary */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '2.5rem',
          alignItems: 'start'
        }}>
          {/* Cart Items List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {cartItems.map(item => (
              <div
                key={item.id}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '4px',
                  border: '1px solid #E8E2D8',
                  padding: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  boxShadow: 'var(--shadow-subtle)',
                  flexWrap: 'wrap'
                }}
              >
                {/* Item Thumbnail */}
                <DishImage dishId={item.id}
                  src={item.image}
                  alt={item.name}
                  style={{
                    width: '90px',
                    height: '90px',
                    objectFit: 'cover',
                    borderRadius: '4px',
                    flexShrink: 0
                  }}
                />

                {/* Details */}
                <div style={{ flexGrow: 1, minWidth: '180px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#C8102E', fontWeight: 600 }}>{item.category}</div>
                  <h3 style={{ fontSize: '1.05rem', color: '#121212', fontFamily: "'Cinzel', serif", marginBottom: '0.3rem' }}>
                    {item.name}
                  </h3>
                  <div style={{ fontSize: '0.9rem', color: '#777777' }}>
                    {formatPrice(item.price)}{item.available === false && <span role="status"> — Unavailable; remove before checkout</span>} each
                  </div>
                </div>

                {/* Quantity Controls */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <QuantitySelector
                    disabled={syncing}
                    quantity={item.quantity}
                    onIncrease={() => updateQuantity(item.id, item.quantity + 1)}
                    onDecrease={() => updateQuantity(item.id, item.quantity - 1)}
                    min={1}
                  />

                  {/* Item Subtotal */}
                  <div style={{ minWidth: '90px', textAlign: 'right', fontWeight: 700, fontSize: '1.05rem', color: '#121212' }}>
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeFromCart(item.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#A0A0A0',
                      cursor: 'pointer',
                      padding: '0.5rem',
                      borderRadius: '4px',
                      transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#D32F2F'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#A0A0A0'}
                    aria-label="Remove item"
                    disabled={syncing}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Cart Order Summary Card */}
          <div style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '4px',
            border: '1px solid #E8E2D8',
            padding: '2rem',
            boxShadow: 'var(--shadow-card)',
            position: 'sticky',
            top: '100px'
          }}>
            <h3 style={{ fontSize: '1.3rem', fontFamily: "'Cinzel', serif", marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #E8E2D8' }}>
              Order Summary
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                <span>Subtotal ({cartItems.reduce((a, i) => a + i.quantity, 0)} items)</span>
                <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(subtotal)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                <span>Estimated Delivery Fee</span>
                <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(deliveryFee)}</span>
              </div>

              <div style={{ borderTop: '1px dashed #E8E2D8', paddingTop: '1rem', marginTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 800, color: '#121212' }}>
                <span>Total Amount</span>
                <span style={{ color: '#C8102E' }}>{formatPrice(total)}</span>
              </div>
            </div>

            <div style={{ fontSize: '0.8rem', color: '#888888', marginBottom: '1.5rem', lineHeight: 1.5 }}>
              * Orders are freshly prepared upon confirmation. Delivery times range from 30 - 45 mins.
            </div>

            <Link to="/checkout" className="btn btn-primary btn-full" style={{ padding: '1rem' }}>
              <span>Proceed to Checkout</span>
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
