import { useMenu } from '../hooks/useMenu';
import MenuRequestState from '../components/MenuRequestState';
import { Link } from 'react-router-dom';
import { Utensils, ArrowRight, Sparkles, Clock, Compass } from 'lucide-react';
import FoodCard from '../components/FoodCard';

export default function HomePage() {
  const request = useMenu();
  const featuredItems = (request.data ?? []).filter(item => item.isPopular).slice(0, 6);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section style={{
        position: 'relative',
        minHeight: '85vh',
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#121212',
        color: '#FFFFFF',
        overflow: 'hidden'
      }}>
        {/* Background Image with Overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `linear-gradient(to right, rgba(18, 18, 18, 0.95) 0%, rgba(18, 18, 18, 0.75) 50%, rgba(18, 18, 18, 0.5) 100%), url('https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          zIndex: 1
        }} />

        {/* Subtle Watermark Kanji */}
        <div style={{
          position: 'absolute',
          right: '5%',
          bottom: '5%',
          fontSize: '22vw',
          color: 'rgba(255, 255, 255, 0.03)',
          fontFamily: 'serif',
          userSelect: 'none',
          zIndex: 1,
          lineHeight: 1
        }}>
          日本
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2, paddingTop: '3rem', paddingBottom: '3rem' }}>
          <div style={{ maxWidth: '680px' }}>
            

            <h1 style={{
              fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
              color: '#FFFFFF',
              fontFamily: "'Cinzel', serif",
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: '1.5rem',
              letterSpacing: '-0.02em'
            }}>
              A Taste of Japan, <span style={{ color: '#C8102E' }}>Made for You.</span>
            </h1>

            <p style={{
              fontSize: 'clamp(1rem, 2vw, 1.15rem)',
              color: '#D0D0D0',
              lineHeight: 1.7,
              marginBottom: '2.5rem',
              fontWeight: 400
            }}>
              Sakamoto brings the art of Japanese culinary tradition directly to your table in Nigeria. Experience hand-crafted sushi, comforting ramen, and sizzling teppan dishes prepared with precision.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link to="/menu" className="btn btn-primary" style={{ padding: '1rem 2.2rem' }}>
                <Utensils size={18} />
                <span>Explore Menu</span>
              </Link>
              <Link to="/menu" className="btn btn-outline-white" style={{ padding: '1rem 2.2rem' }}>
                <span>Order Now</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT SECTION */}
      <section className="section-padding" style={{ backgroundColor: '#FAF7F2' }}>
        <div className="container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '4rem',
            alignItems: 'center'
          }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'relative',
                borderRadius: '4px',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-card)'
              }}>
                <img
                  src="https://images.unsplash.com/photo-1552611052-33e04de081de?auto=format&fit=crop&w=800&q=80"
                  alt="Japanese Chef preparing food"
                  style={{ width: '100%', height: '440px', objectFit: 'cover' }}
                />
              </div>
        
            </div>

            <div>
              <div style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                color: '#C8102E',
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                marginBottom: '0.8rem'
              }}>
                Our Philosophy
              </div>
              <h2 style={{ fontSize: '2.4rem', marginBottom: '1.5rem', color: '#121212' }}>
                Crafting Culinary Harmony in Every Bowl & Roll
              </h2>
              <p style={{ color: '#555555', fontSize: '1.02rem', lineHeight: 1.7, marginBottom: '1.2rem' }}>
                "Sakamoto brings the spirit of Japanese dining to Nigeria through carefully prepared dishes, bold flavours, and a modern dining experience."
              </p>
              <p style={{ color: '#666666', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                Every meal at Sakamoto is a balance of taste, texture, and visual elegance. From our 18-hour simmered Tonkotsu broths to fresh salmon sushi rolls, we take pride in serving meals made to order with uncompromising quality.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.2rem' }}>
                <div style={{ borderLeft: '3px solid #C8102E', paddingLeft: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>Master Technique</h4>
                  <p style={{ fontSize: '0.85rem', color: '#777777' }}>Traditional Japanese knife skills and broth preparation.</p>
                </div>
                <div style={{ borderLeft: '3px solid #121212', paddingLeft: '1rem' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '0.3rem' }}>Fast Delivery</h4>
                  <p style={{ fontSize: '0.85rem', color: '#777777' }}>Insulated thermal packaging to keep food fresh.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RECOMMENDED MENU SECTION */}
      <section className="section-padding" style={{ backgroundColor: '#FFFFFF', borderTop: '1px solid #E8E2D8', borderBottom: '1px solid #E8E2D8' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '3rem',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div>
             
              <h2 style={{ fontSize: '2.2rem', color: '#121212' }}>Popular Dishes</h2>
            </div>
            <Link to="/menu" className="btn btn-secondary">
              <span>View Full Menu</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '2rem'
          }}>
            <MenuRequestState {...request} />
            {!request.loading && !request.error && featuredItems.length === 0 && <p>No featured dishes available.</p>}
            {featuredItems.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. WHY SAKAMOTO */}
      <section className="section-padding" style={{ backgroundColor: '#FAF7F2' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 3.5rem auto' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#C8102E', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              Why Choose Us
            </div>
            <h2 style={{ fontSize: '2.2rem', color: '#121212' }}>The Sakamoto Standard</h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2rem'
          }}>
            <div style={{
              backgroundColor: '#FFFFFF',
              padding: '2.2rem 1.8rem',
              borderRadius: '4px',
              border: '1px solid #E8E2D8',
              textAlign: 'center',
              transition: 'transform 0.3s ease'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                backgroundColor: 'rgba(200, 16, 46, 0.08)',
                color: '#C8102E',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}>
                <Sparkles size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.8rem' }}>Fresh Ingredients</h3>
              <p style={{ color: '#666666', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Premium Atlantic salmon, authentic Japanese condiments, and freshly sourced produce delivered daily.
              </p>
            </div>

            <div style={{
              backgroundColor: '#FFFFFF',
              padding: '2.2rem 1.8rem',
              borderRadius: '4px',
              border: '1px solid #E8E2D8',
              textAlign: 'center',
              transition: 'transform 0.3s ease'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                backgroundColor: 'rgba(18, 18, 18, 0.08)',
                color: '#121212',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}>
                <Compass size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.8rem' }}>Authentic Inspiration</h3>
              <p style={{ color: '#666666', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Crafted by experienced chefs who respect centuries-old Japanese cooking techniques and flavour profiles.
              </p>
            </div>

            <div style={{
              backgroundColor: '#FFFFFF',
              padding: '2.2rem 1.8rem',
              borderRadius: '4px',
              border: '1px solid #E8E2D8',
              textAlign: 'center',
              transition: 'transform 0.3s ease'
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                backgroundColor: 'rgba(200, 16, 46, 0.08)',
                color: '#C8102E',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem auto'
              }}>
                <Clock size={28} />
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.8rem' }}>Convenient Ordering</h3>
              <p style={{ color: '#666666', fontSize: '0.92rem', lineHeight: 1.6 }}>
                Seamless online food selection, instant cart calculation, and direct delivery straight to your home or office.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CTA SECTION */}
      <section style={{
        backgroundColor: '#121212',
        color: '#FFFFFF',
        padding: '5rem 0',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 2 }}>
          <h2 style={{
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            color: '#FFFFFF',
            fontFamily: "'Cinzel', serif",
            marginBottom: '1.2rem'
          }}>
            Your next favourite meal is waiting.
          </h2>
          <p style={{ color: '#A0A0A0', fontSize: '1.1rem', maxWidth: '550px', margin: '0 auto 2.5rem auto' }}>
            Experience the finest sushi, ramen, and donburi delivered piping hot to your doorstep.
          </p>
          <Link to="/menu" className="btn btn-primary" style={{ padding: '1.1rem 2.5rem', fontSize: '1rem' }}>
            <Utensils size={18} />
            <span>Explore the Menu</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
