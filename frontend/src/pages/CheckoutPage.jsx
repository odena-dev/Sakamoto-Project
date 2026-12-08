import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CreditCard, Landmark, Banknote, ShieldCheck, ArrowLeft, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../data/foodData';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cartItems, getSubtotal, deliveryFee, getTotal, clearCart, catalogueError, validateCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    city: 'Lagos',
    state: 'Lagos State',
    deliveryNotes: '',
    paymentMethod: 'card'
  });

  const [errors, setErrors] = useState({});

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '2rem', fontFamily: "'Cinzel', serif", marginBottom: '1rem' }}>No Items in Cart</h2>
        <p style={{ color: '#666666', marginBottom: '2rem' }}>Please add dishes to your cart before proceeding to checkout.</p>
        <Link to="/menu" className="btn btn-primary">
          Return to Menu
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required for delivery contact.';
    } else if (formData.phone.trim().length < 10) {
      newErrors.phone = 'Please enter a valid phone number.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Street address is required for delivery.';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required.';
    }

    if (!formData.state.trim()) {
      newErrors.state = 'State is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    if (!await validateCart()) return;

    // Generate unique order number
    const orderNumber = 'SKM-' + Math.floor(100000 + Math.random() * 900000);
    const orderDate = new Date().toLocaleString('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const orderPayload = {
      orderNumber,
      orderDate,
      customer: {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        notes: formData.deliveryNotes
      },
      paymentMethod: formData.paymentMethod,
      items: [...cartItems],
      subtotal: getSubtotal(),
      deliveryFee,
      total: getTotal(),
      estimatedTime: '30 - 45 Minutes'
    };

    // Clear active cart state
    clearCart();

    // Navigate to order confirmation page with order state
    navigate('/confirmation', { state: { order: orderPayload } });
  };

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {catalogueError && <p role="alert">{catalogueError}</p>}
        {/* Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <Link to="/cart" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#666666', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.8rem' }}>
            <ArrowLeft size={16} />
            <span>Return to Shopping Cart</span>
          </Link>
          <h1 style={{ fontSize: '2.2rem', fontFamily: "'Cinzel', serif", color: '#121212' }}>
            Checkout & Order Delivery
          </h1>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            alignItems: 'start'
          }}>
            {/* Left Column: Customer & Delivery Info Form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Section 1: Customer Info */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '4px',
                border: '1px solid #E8E2D8',
                padding: '2rem',
                boxShadow: 'var(--shadow-subtle)'
              }}>
                <h3 style={{ fontSize: '1.2rem', fontFamily: "'Cinzel', serif", marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ backgroundColor: '#121212', color: '#FFFFFF', width: '24px', height: '24px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>1</span>
                  Customer Details
                </h3>

                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="fullName"
                    className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                    placeholder="e.g. Babatunde Sakamoto"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                  {errors.fullName && <div className="invalid-feedback">{errors.fullName}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      placeholder="babatunde@example.ng"
                      value={formData.email}
                      onChange={handleChange}
                    />
                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                      placeholder="+234 801 234 5678"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                    {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
                  </div>
                </div>
              </div>

              {/* Section 2: Delivery Address */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '4px',
                border: '1px solid #E8E2D8',
                padding: '2rem',
                boxShadow: 'var(--shadow-subtle)'
              }}>
                <h3 style={{ fontSize: '1.2rem', fontFamily: "'Cinzel', serif", marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ backgroundColor: '#121212', color: '#FFFFFF', width: '24px', height: '24px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>2</span>
                  Delivery Destination
                </h3>

                <div className="form-group">
                  <label className="form-label">Street Address *</label>
                  <input
                    type="text"
                    name="address"
                    className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                    placeholder="House/Apt Number, Street Name, Estate/District"
                    value={formData.address}
                    onChange={handleChange}
                  />
                  {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">City *</label>
                    <input
                      type="text"
                      name="city"
                      className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                      value={formData.city}
                      onChange={handleChange}
                    />
                    {errors.city && <div className="invalid-feedback">{errors.city}</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">State *</label>
                    <input
                      type="text"
                      name="state"
                      className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                      value={formData.state}
                      onChange={handleChange}
                    />
                    {errors.state && <div className="invalid-feedback">{errors.state}</div>}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Special Delivery Instructions (Optional)</label>
                  <textarea
                    name="deliveryNotes"
                    className="form-control"
                    rows="2"
                    placeholder="e.g. Leave at security desk, call when arriving..."
                    value={formData.deliveryNotes}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Section 3: Payment Method Selection */}
              <div style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '4px',
                border: '1px solid #E8E2D8',
                padding: '2rem',
                boxShadow: 'var(--shadow-subtle)'
              }}>
                <h3 style={{ fontSize: '1.2rem', fontFamily: "'Cinzel', serif", marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <span style={{ backgroundColor: '#121212', color: '#FFFFFF', width: '24px', height: '24px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>3</span>
                  Payment Option
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    border: formData.paymentMethod === 'card' ? '2px solid #C8102E' : '1px solid #E8E2D8',
                    backgroundColor: formData.paymentMethod === 'card' ? 'rgba(200, 16, 46, 0.03)' : '#FFFFFF',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={formData.paymentMethod === 'card'}
                        onChange={handleChange}
                      />
                      <CreditCard size={20} color="#C8102E" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Debit / Credit Card</div>
                        <div style={{ fontSize: '0.8rem', color: '#777777' }}>Mastercard, Visa, Verve (Simulated)</div>
                      </div>
                    </div>
                    {formData.paymentMethod === 'card' && <Check size={18} color="#C8102E" />}
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    border: formData.paymentMethod === 'bank' ? '2px solid #C8102E' : '1px solid #E8E2D8',
                    backgroundColor: formData.paymentMethod === 'bank' ? 'rgba(200, 16, 46, 0.03)' : '#FFFFFF',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank"
                        checked={formData.paymentMethod === 'bank'}
                        onChange={handleChange}
                      />
                      <Landmark size={20} color="#121212" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Instant Bank Transfer</div>
                        <div style={{ fontSize: '0.8rem', color: '#777777' }}>Direct account transfer upon delivery confirmation</div>
                      </div>
                    </div>
                    {formData.paymentMethod === 'bank' && <Check size={18} color="#C8102E" />}
                  </label>

                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    border: formData.paymentMethod === 'cod' ? '2px solid #C8102E' : '1px solid #E8E2D8',
                    backgroundColor: formData.paymentMethod === 'cod' ? 'rgba(200, 16, 46, 0.03)' : '#FFFFFF',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cod"
                        checked={formData.paymentMethod === 'cod'}
                        onChange={handleChange}
                      />
                      <Banknote size={20} color="#4CAF50" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>Cash on Delivery</div>
                        <div style={{ fontSize: '0.8rem', color: '#777777' }}>Pay with cash or POS to courier rider</div>
                      </div>
                    </div>
                    {formData.paymentMethod === 'cod' && <Check size={18} color="#C8102E" />}
                  </label>
                </div>
              </div>

            </div>

            {/* Right Column: Itemized Order Summary */}
            <div style={{
              backgroundColor: '#FFFFFF',
              borderRadius: '4px',
              border: '1px solid #E8E2D8',
              padding: '2rem',
              boxShadow: 'var(--shadow-card)',
              position: 'sticky',
              top: '100px'
            }}>
              <h3 style={{ fontSize: '1.3rem', fontFamily: "'Cinzel', serif", marginBottom: '1.2rem', paddingBottom: '1rem', borderBottom: '1px solid #E8E2D8' }}>
                Order Summary
              </h3>

              {/* Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', marginBottom: '1.5rem', maxHeight: '240px', overflowY: 'auto', paddingRight: '0.3rem' }}>
                {cartItems.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.88rem' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#121212' }}>{item.name}</div>
                      <div style={{ fontSize: '0.78rem', color: '#888888' }}>Qty: {item.quantity} × {formatPrice(item.price)}</div>
                    </div>
                    <div style={{ fontWeight: 700, color: '#121212' }}>
                      {formatPrice(item.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div style={{ borderTop: '1px solid #E8E2D8', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                  <span>Food Subtotal</span>
                  <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(getSubtotal())}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666666' }}>
                  <span>Delivery Fee</span>
                  <span style={{ fontWeight: 600, color: '#121212' }}>{formatPrice(deliveryFee)}</span>
                </div>
                <div style={{ borderTop: '1px dashed #E8E2D8', paddingTop: '0.8rem', marginTop: '0.4rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.25rem', fontWeight: 800, color: '#121212' }}>
                  <span>Total Payable</span>
                  <span style={{ color: '#C8102E' }}>{formatPrice(getTotal())}</span>
                </div>
              </div>

              <div style={{ margin: '1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.82rem', color: '#666666', backgroundColor: '#FAF7F2', padding: '0.8rem', borderRadius: '4px' }}>
                <ShieldCheck size={18} color="#4CAF50" style={{ flexShrink: 0 }} />
                <span>Simulated Secure Ordering. No real payment charged.</span>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                style={{ padding: '1.1rem', fontSize: '1rem' }}
              >
                <span>Place Order • {formatPrice(getTotal())}</span>
              </button>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
