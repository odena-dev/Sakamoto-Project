import {authRequest} from '../api/auth';
import {useAuth} from '../hooks/useAuth';
import { useState,useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../data/foodData';
import { NIGERIAN_STATES } from '../data/nigerianStates';

export default function CheckoutPage() {
  const {user}=useAuth();
  const [busy,setBusy]=useState(false);
  const submitting=useRef(false);
  const [checkoutId]=useState(()=>{const key=`sakamoto_checkout_${user.id}`;let value=sessionStorage.getItem(key);if(!value){value=crypto.randomUUID();sessionStorage.setItem(key,value);}return value;});
  const { cartItems, getSubtotal, deliveryFee, getTotal, catalogueError, validateCart } = useCart();

  const [formData, setFormData] = useState({
    fullName: user.name ?? '',
    email: user.email ?? '',
    phone: user.phone ?? '',
    address: '',
    city: '',
    state: '',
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
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // A town entered for the previous state needs to be confirmed again.
      ...(name === 'state' && prev.state && prev.state !== value ? { city: '' } : {}),
    }));
    setErrors(prev => ({ ...prev, [name]: '', ...(name === 'state' ? { city: '' } : {}) }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required for delivery contact.';
    } else if (!/^[+0-9 ()-]{7,30}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number.';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Street address is required for delivery.';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'Enter your city or town.';
    }

    if (!NIGERIAN_STATES.includes(formData.state)) {
      newErrors.state = 'Select a Nigerian state or the Federal Capital Territory.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(submitting.current)return;

    if (!validateForm()) {
      // Scroll to first error
      window.scrollTo({ top: 200, behavior: 'smooth' });
      return;
    }

    submitting.current=true;setBusy(true);
    try {
      const checked=await validateCart();if(!checked){submitting.current=false;setBusy(false);return;}
      const delivery={...formData,notes:formData.deliveryNotes};delete delivery.deliveryNotes;delete delivery.paymentMethod;
      const result=await authRequest('/orders/checkout',{method:'POST',body:{checkoutId,cartRevision:checked.revision,delivery}});
      if(result.payment?.authorizationUrl)window.location.assign(result.payment.authorizationUrl);
      else window.location.assign(`/orders/${result.order.id}`);
    }catch(error){setErrors({submit:error.message});setBusy(false);submitting.current=false;}

  };

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {errors.submit && <p role="alert">{errors.submit} <Link to="/orders">Check Orders</Link></p>}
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
                    autoComplete="shipping name"
                    maxLength={500}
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
                      autoComplete="shipping email"
                      maxLength={500}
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
                      autoComplete="shipping tel"
                      maxLength={30}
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
                  <label className="form-label" htmlFor="delivery-address">Street Address *</label>
                  <input
                    type="text"
                    id="delivery-address"
                    name="address"
                    autoComplete="shipping address-line1"
                    maxLength={500}
                    className={`form-control ${errors.address ? 'is-invalid' : ''}`}
                    placeholder="House/Apt Number, Street Name, Estate/District"
                    value={formData.address}
                    onChange={handleChange}
                  />
                  {errors.address && <div className="invalid-feedback">{errors.address}</div>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="delivery-state">State *</label>
                    <select
                      id="delivery-state"
                      name="state"
                      autoComplete="shipping address-level1"
                      className={`form-control ${errors.state ? 'is-invalid' : ''}`}
                      value={formData.state}
                      onChange={handleChange}
                      aria-required="true"
                      aria-invalid={Boolean(errors.state)}
                      aria-describedby={errors.state ? 'delivery-state-error' : undefined}
                    >
                      <option value="" disabled>Select state</option>
                      {NIGERIAN_STATES.map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                    {errors.state && <div id="delivery-state-error" className="invalid-feedback" role="alert">{errors.state}</div>}
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="delivery-city">City or town *</label>
                    <input
                      id="delivery-city"
                      type="text"
                      name="city"
                      autoComplete="shipping address-level2"
                      maxLength={500}
                      className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                      placeholder="Enter city or town"
                      value={formData.city}
                      onChange={handleChange}
                      aria-required="true"
                      aria-invalid={Boolean(errors.city)}
                      aria-describedby={errors.city ? 'delivery-city-error' : undefined}
                    />
                    {errors.city && <div id="delivery-city-error" className="invalid-feedback" role="alert">{errors.city}</div>}
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Special Delivery Instructions (Optional)</label>
                  <textarea
                    name="deliveryNotes"
                    maxLength={500}
                    className="form-control"
                    rows="2"
                    placeholder="e.g. Leave at security desk, call when arriving..."
                    value={formData.deliveryNotes}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div style={{padding:'2rem',background:'white',border:'1px solid #E8E2D8'}}><h3>Paystack test checkout</h3><p>Payment takes place on Paystack. Use test payment details only; no card data is collected here.</p></div>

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
                <span>Paystack test mode. Payment is confirmed only after server verification.</span>
              </div>

              <button
                type="submit" disabled={busy}
                className="btn btn-primary btn-full"
                style={{ padding: '1.1rem', fontSize: '1rem' }}
              >
                <span>Continue to test payment • {formatPrice(getTotal())}</span>
              </button>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
}
