import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Globe, Share2, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{ backgroundColor: '#121212', color: '#E0E0E0', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '4rem', paddingBottom: '2rem' }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '3rem',
          marginBottom: '3rem'
        }}>
          {/* Col 1: Brand Info */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.2rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                backgroundColor: '#C8102E',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.1rem',
                fontFamily: 'serif',
                borderRadius: '2px'
              }}>
                坂
              </div>
              <span style={{ fontFamily: "'Cinzel', serif", fontSize: '1.3rem', fontWeight: 800, letterSpacing: '0.12em', color: '#FFFFFF' }}>
                SAKAMOTO
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', color: '#A0A0A0', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Sakamoto brings the spirit of Japanese dining to Nigeria through carefully prepared dishes, bold authentic flavours, and a modern dining experience.
            </p>
            <div style={{ display: 'flex', gap: '1rem', color: '#A0A0A0' }}>
              <a href="#website" style={{ color: '#A0A0A0', transition: 'color 0.2s' }} aria-label="Website">
                <Globe size={20} />
              </a>
              <a href="#share" style={{ color: '#A0A0A0', transition: 'color 0.2s' }} aria-label="Share">
                <Share2 size={20} />
              </a>
              <a href="#chat" style={{ color: '#A0A0A0', transition: 'color 0.2s' }} aria-label="Chat">
                <MessageCircle size={20} />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: "'Cinzel', serif" }}>
              Explore
            </h4>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem', color: '#A0A0A0' }}>
              <li>
                <Link to="/" style={{ color: '#A0A0A0' }}>Home</Link>
              </li>
              <li>
                <Link to="/menu" style={{ color: '#A0A0A0' }}>Our Full Menu</Link>
              </li>
              <li>
                <Link to="/cart" style={{ color: '#A0A0A0' }}>Your Cart</Link>
              </li>
              <li>
                <Link to="/checkout" style={{ color: '#A0A0A0' }}>Checkout & Order</Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Hours & Location */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: "'Cinzel', serif" }}>
              Dining Hours
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem', color: '#A0A0A0' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <Clock size={18} style={{ color: '#C8102E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <div style={{ color: '#FFFFFF', fontWeight: 600 }}>Monday – Sunday</div>
                  <div>11:00 AM – 10:30 PM</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <MapPin size={18} style={{ color: '#C8102E', marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <div style={{ color: '#FFFFFF', fontWeight: 600 }}>Victoria Island</div>
                  <div>8, Siakoro Street, Wuse 2</div>
                </div>
              </div>
            </div>
          </div>

          {/* Col 4: Contact & Orders */}
          <div>
            <h4 style={{ color: '#FFFFFF', fontSize: '1.05rem', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: "'Cinzel', serif" }}>
              Contact & Hotline
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', fontSize: '0.9rem', color: '#A0A0A0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Phone size={18} style={{ color: '#C8102E', flexShrink: 0 }} />
                <a className="footer-contact" href="tel:+2239072179149">+223 9072179149</a>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Mail size={18} style={{ color: '#C8102E', flexShrink: 0 }} />
                <a className="footer-contact" href="mailto:orders@sakamoto.ng">orders@sakamoto.ng</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.08)',
          paddingTop: '1.8rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.82rem',
          color: '#777777'
        }}>
          <div>
            © {new Date().getFullYear()} SAKAMOTO Japanese Kitchen & Dining. All rights reserved.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>University Project Defense Demo</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
