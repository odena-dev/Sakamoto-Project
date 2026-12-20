import DishImage from "../components/DishImage";
import { useMenu } from '../hooks/useMenu';
import MenuRequestState from '../components/MenuRequestState';
import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Clock, Flame, ShieldCheck } from 'lucide-react';
import { formatPrice } from '../data/foodData';
import { useCart } from '../hooks/useCart';
import QuantitySelector from '../components/QuantitySelector';

export default function FoodDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, syncing } = useCart();
  const [quantity, setQuantity] = useState(1);

  const request = useMenu(id);
  const food = request.data;

  if (request.loading || (request.error && request.error.status !== 404)) return <MenuRequestState {...request} />;

  if (!food) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Dish Not Found</h2>
        <p style={{ color: '#666666', marginBottom: '2rem' }}>The food item you are looking for does not exist or has been removed.</p>
        <Link to="/menu" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Menu</span>
        </Link>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (food.available) addToCart(food, quantity);
  };

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', padding: '3rem 0 6rem 0' }}>
      <div className="container">
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            color: '#666666',
            fontWeight: 600,
            fontSize: '0.92rem',
            cursor: 'pointer',
            marginBottom: '2rem',
            padding: 0
          }}
        >
          <ArrowLeft size={18} />
          <span>Back to Menu</span>
        </button>

        {/* Main Details Grid */}
        <div style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '4px',
          border: '1px solid #E8E2D8',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-card)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '0'
        }}>
          {/* Left: Food Image */}
          <div style={{
            position: 'relative',
            backgroundColor: '#121212',
            minHeight: '400px',
            maxHeight: '550px'
          }}>
            <DishImage dishId={food.id}
              src={food.image}
              alt={food.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
            <div style={{
              position: 'absolute',
              top: '1.5rem',
              left: '1.5rem',
              display: 'flex',
              gap: '0.5rem'
            }}>
              <span className="badge-category" style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: '#121212' }}>
                {food.category}
              </span>
              {food.spicy && (
                <span style={{
                  backgroundColor: '#D32F2F',
                  color: '#FFFFFF',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '0.25rem 0.6rem',
                  borderRadius: '2px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem'
                }}>
                  <Flame size={12} /> Spicy
                </span>
              )}
            </div>
          </div>

          {/* Right: Food Details Content */}
          <div style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#C8102E', fontWeight: 700, letterSpacing: '0.15em', marginBottom: '0.4rem' }}>
                {food.japaneseName}
              </div>
              
              <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', fontFamily: "'Cinzel', serif", marginBottom: '1rem', color: '#121212' }}>
                {food.name}
              </h1>

              <div style={{
                fontSize: '1.8rem',
                fontWeight: 800,
                color: '#121212',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <span>{formatPrice(food.price)}</span>
                <span style={{ fontSize: '0.85rem', color: '#777777', fontWeight: 400 }}>VAT Inclusive</span>
              </div>

              <p style={{ color: '#555555', fontSize: '1rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                {food.description}
              </p>

              {/* Prep time & freshness tag */}
              <div style={{
                display: 'flex',
                gap: '1.5rem',
                padding: '1rem 1.2rem',
                backgroundColor: '#FAF7F2',
                borderRadius: '4px',
                border: '1px solid #E8E2D8',
                marginBottom: '2rem',
                fontSize: '0.88rem',
                color: '#555555'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="#C8102E" />
                  <span>Prep time: <strong>{food.prepTime}</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={18} color="#C8102E" />
                  <span>Made Fresh to Order</span>
                </div>
              </div>

              {/* Ingredients List */}
              {food.ingredients && food.ingredients.length > 0 && (
                <div style={{ marginBottom: '2.5rem' }}>
                  <h4 style={{ fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#121212', marginBottom: '0.8rem' }}>
                    Key Ingredients
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {food.ingredients.map((ing, idx) => (
                      <span
                        key={idx}
                        style={{
                          backgroundColor: '#F0ECE5',
                          color: '#333333',
                          fontSize: '0.82rem',
                          padding: '0.3rem 0.8rem',
                          borderRadius: '2px',
                          fontWeight: 500
                        }}
                      >
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Selector & Add to Cart Controls */}
            <div style={{
              borderTop: '1px solid #E8E2D8',
              paddingTop: '1.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              flexWrap: 'wrap'
            }}>
              <div>
                <div style={{ fontSize: '0.8rem', color: '#777777', marginBottom: '0.3rem', fontWeight: 600 }}>Quantity</div>
                <QuantitySelector
                  quantity={quantity}
                  onIncrease={() => setQuantity(q => q + 1)}
                  onDecrease={() => setQuantity(q => Math.max(1, q - 1))}
                  min={1}
                />
              </div>

              <div style={{ flexGrow: 1, minWidth: '200px' }}>
                <div style={{ fontSize: '0.8rem', color: '#777777', marginBottom: '0.3rem', visibility: 'hidden' }}>Submit</div>
                <button
                  disabled={!food.available || syncing}
                  onClick={handleAddToCart}
                  className="btn btn-primary btn-full"
                  style={{ height: '42px' }}
                >
                  <Plus size={18} />
                  <span>{food.available ? `Add ${quantity} to Cart • ${formatPrice(food.price * quantity)}` : 'Currently unavailable'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
