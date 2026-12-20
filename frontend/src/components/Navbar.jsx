import AccountMenu from './AccountMenu';
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingBag, Menu as MenuIcon, X, Utensils } from 'lucide-react';
import { useCart } from '../hooks/useCart';

export default function Navbar() {
  const location = useLocation();
  // Each navigation closes both disclosures, including browser back/forward.
  return <Header key={location.key} location={location} />;
}

function Header({ location }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { getItemCount } = useCart();
  const cartCount = getItemCount();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`navbar-header ${isScrolled ? 'scrolled' : ''}`}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: isScrolled ? '#121212' : '#121212',
        color: '#FFFFFF',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        transition: 'all 0.3s ease'
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', textDecoration: 'none' }}>
          <div style={{
            width: '42px',
            height: '42px',
            backgroundColor: '#C8102E',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.2rem',
            fontFamily: 'serif',
            borderRadius: '2px',
            letterSpacing: '1px'
          }}>
            坂
          </div>
          <div>
            <div style={{
              fontFamily: "'Cinzel', serif",
              fontSize: '1.4rem',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: '#FFFFFF',
              lineHeight: 1
            }}>
              SAKAMOTO
            </div>
            <div style={{
              fontSize: '0.65rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#A0A0A0',
              marginTop: '3px'
            }}>
              Japanese Kitchen & Dining
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav" style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
          <Link
            to="/"
            style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: location.pathname === '/' ? '#C8102E' : '#FFFFFF',
              position: 'relative'
            }}
          >
            Home
          </Link>
          <Link
            to="/menu"
            style={{
              fontSize: '0.9rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: location.pathname.startsWith('/menu') ? '#C8102E' : '#FFFFFF'
            }}
          >
            Menu
          </Link>
          
          <Link
            to="/cart"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              color: location.pathname === '/cart' ? '#C8102E' : '#FFFFFF',
              position: 'relative'
            }}
            aria-label="View Shopping Cart"
          >
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <ShoppingBag size={22} />
              {cartCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-8px',
                    right: '-10px',
                    backgroundColor: '#C8102E',
                    color: '#FFFFFF',
                    fontSize: '0.7rem',
                    fontWeight: 800,
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 5px rgba(0,0,0,0.3)'
                  }}
                >
                  {cartCount}
                </span>
              )}
            </div>
            <span>Cart</span>
          </Link>

          <Link to="/menu" className="btn btn-primary btn-sm" style={{ marginLeft: '0.5rem' }}>
            <Utensils size={15} />
            <span>Order Now</span>
          </Link>
        </nav>

        <AccountMenu closeDrawer={() => setMobileMenuOpen(false)} />
        {/* Mobile Hamburger Button */}
        <div className="mobile-toggle" style={{ display: 'none' }}>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'none',
              border: 'none',
              color: '#FFFFFF',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0.5rem'
            }}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={26} /> : <MenuIcon size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#181818',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            padding: '1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1.2rem'
          }}
        >
          <Link
            to="/"
            style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: location.pathname === '/' ? '#C8102E' : '#FFFFFF',
              padding: '0.5rem 0'
            }}
          >
            Home
          </Link>
          <Link
            to="/menu"
            style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: location.pathname.startsWith('/menu') ? '#C8102E' : '#FFFFFF',
              padding: '0.5rem 0'
            }}
          >
            Menu
          </Link>
          <Link
            to="/cart"
            style={{
              fontSize: '1rem',
              fontWeight: 600,
              color: location.pathname === '/cart' ? '#C8102E' : '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem 0'
            }}
          >
            <span>Cart</span>
            {cartCount > 0 && (
              <span
                style={{
                  backgroundColor: '#C8102E',
                  color: '#FFFFFF',
                  padding: '0.2rem 0.6rem',
                  borderRadius: '10px',
                  fontSize: '0.8rem',
                  fontWeight: 700
                }}
              >
                {cartCount} items
              </span>
            )}
          </Link>
          <Link to="/menu" className="btn btn-primary btn-full" style={{ marginTop: '0.5rem' }}>
            <Utensils size={16} />
            <span>Explore Menu & Order</span>
          </Link>
        </div>
      )}

      {/* Inline styles for media query responsiveness */}
      <style>{`
        @media (max-width: 820px) {
          .desktop-nav {
            display: none !important;
          }
          .mobile-toggle {
            display: block !important;
          }
        }
      `}</style>
    </header>
  );
}
