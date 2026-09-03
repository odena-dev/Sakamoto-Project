import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Clock, MapPin, Phone, Mail, Utensils, Home, ShoppingBag } from 'lucide-react';
import { formatPrice } from '../data/foodData';

export default function ConfirmationPage() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '2rem', fontFamily: "'Cinzel', serif", marginBottom: '1rem' }}>No Active Order Found</h2>
        <p style={{ color: '#666666', marginBottom: '2rem' }}>You have not placed an order yet or your session has expired.</p>
        <Link to="/menu" className="btn btn-primary">
          Explore Our Menu
        </Link>
      </div>
    );
  }

  const getPaymentLabel = (method) => {
    switch (method) {
      case 'card': return 'Debit / Credit Card (Simulated)';
      case 'bank': return 'Instant Bank Transfer';
      case 'cod': return 'Cash on Delivery';
      default: return 'Online Payment';
    }
  };

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', padding: '3.5rem 0 6rem 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        {/* Success Header Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '4px',
          border: '1px solid #E8E2D8',
          padding: '3rem 2rem',
          textAlign: 'center',
          boxShadow: 'var(--shadow-card)',
          marginBottom: '2rem'
        }}>
          <div style={{
            width: '72px',
            height: '72px',
            backgroundColor: 'rgba(76, 175, 80, 0.1)',
            color: '#4CAF50',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.2rem auto'
          }}>
            <CheckCircle2 size={44} />
          </div>

          <div style={{ fontSize: '0.85rem', color: '#C8102E', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.4rem' }}>
            Order Successfully Placed
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontFamily: "'Cinzel', serif", marginBottom: '0.5rem', color: '#121212' }}>
            Order Confirmed!
          </h1>
          <p style={{ color: '#555555', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            Thank you for ordering from <strong>Sakamoto</strong>, {order.customer.fullName}.
          </p>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.8rem',
            padding: '0.6rem 1.4rem',
            backgroundColor: '#FAF7F2',
            border: '1px border #E8E2D8',
            borderRadius: '4px',
            fontSize: '1.05rem',
            fontWeight: 700,
            color: '#121212'
          }}>
            <span>Order Reference:</span>
            <span style={{ color: '#C8102E' }}>{order.orderNumber}</span>
          </div>
        </div>

        {/* Order Details & Delivery Status Card */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '4px',
          border: '1px solid #E8E2D8',
          padding: '2rem',
          boxShadow: 'var(--shadow-subtle)',
          marginBottom: '2rem'
        }}>
          {/* Estimated Delivery Time Header */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            padding: '1.2rem',
            backgroundColor: 'rgba(200, 16, 46, 0.05)',
            borderLeft: '4px solid #C8102E',
            borderRadius: '2px',
            marginBottom: '2rem'
          }}>
            <Clock size={28} color="#C8102E" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.85rem', color: '#666666', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Estimated Delivery Time</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#121212' }}>{order.estimatedTime}</div>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem'
          }}>
            {/* Customer & Address Details */}
            <div>
              <h4 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#121212', marginBottom: '1rem', borderBottom: '1px solid #E8E2D8', paddingBottom: '0.5rem' }}>
                Delivery Information
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', color: '#555555' }}>
                <div style={{ fontWeight: 700, color: '#121212' }}>{order.customer.fullName}</div>
                <div>{order.customer.address}</div>
                <div>{order.customer.city}, {order.customer.state}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.3rem' }}>
                  <Phone size={14} color="#C8102E" />
                  <span>{order.customer.phone}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Mail size={14} color="#C8102E" />
                  <span>{order.customer.email}</span>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div>
              <h4 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#121212', marginBottom: '1rem', borderBottom: '1px solid #E8E2D8', paddingBottom: '0.5rem' }}>
                Payment Method
              </h4>
              <div style={{ fontSize: '0.9rem', color: '#555555', lineHeight: 1.6 }}>
                <div style={{ fontWeight: 700, color: '#121212', marginBottom: '0.3rem' }}>
                  {getPaymentLabel(order.paymentMethod)}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#888888' }}>Date: {order.orderDate}</div>
              </div>
            </div>
          </div>

          {/* Itemized Order Table */}
          <h4 style={{ fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#121212', marginBottom: '1rem', borderBottom: '1px solid #E8E2D8', paddingBottom: '0.5rem' }}>
            Items Ordered
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem' }}>
            {order.items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '0.8rem', borderBottom: '1px dashed #F0ECE5', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                  <img src={item.image} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '2px' }} />
                  <div>
                    <div style={{ fontWeight: 600, color: '#121212' }}>{item.name}</div>
                    <div style={{ fontSize: '0.8rem', color: '#888888' }}>Qty: {item.quantity} × {formatPrice(item.price)}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: '#121212' }}>
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.92rem', paddingTop: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
              <span>Subtotal</span>
              <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(order.subtotal)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
              <span>Delivery Fee</span>
              <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(order.deliveryFee)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 800, color: '#121212', paddingTop: '0.8rem', borderTop: '2px solid #121212' }}>
              <span>Total Paid</span>
              <span style={{ color: '#C8102E' }}>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Next Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/menu" className="btn btn-primary" style={{ padding: '0.9rem 1.8rem' }}>
            <Utensils size={16} />
            <span>Continue Shopping</span>
          </Link>
          <Link to="/" className="btn btn-secondary" style={{ padding: '0.9rem 1.8rem' }}>
            <Home size={16} />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
