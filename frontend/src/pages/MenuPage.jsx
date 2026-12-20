import { useMenu } from '../hooks/useMenu';
import MenuRequestState from '../components/MenuRequestState';
import { useState, useMemo } from 'react';
import { Search, SlidersHorizontal, UtensilsCrossed } from 'lucide-react';
import { CATEGORIES } from '../data/foodData';
import FoodCard from '../components/FoodCard';

export default function MenuPage() {
  const request = useMenu();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFoods = useMemo(() => {
    return (request.data ?? []).filter(food => {
      const matchesCategory = selectedCategory === 'All' || food.category === selectedCategory;
      const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            food.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            food.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [request.data, selectedCategory, searchQuery]);

  return (
    <div style={{ backgroundColor: '#FAF7F2', minHeight: '85vh', paddingBottom: '5rem' }}>
      {/* Menu Header Banner */}
      <div style={{
        backgroundColor: '#121212',
        color: '#FFFFFF',
        padding: '3.5rem 0',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        position: 'relative'
      }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: '0.85rem',
            color: '#C8102E',
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: '0.5rem'
          }}>
            お品書き — Menu Selection
          </div>
          <h1 style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', color: '#FFFFFF', fontFamily: "'Cinzel', serif", marginBottom: '0.8rem' }}>
            Discover Japanese Cuisine
          </h1>
          <p style={{ color: '#A0A0A0', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Select from our fresh nigiri sushi, rich simmering ramen broth, savory donburi rice bowls, and traditional drinks.
          </p>
        </div>
      </div>

      <div className="container" style={{ paddingTop: '2.5rem' }}>
        {/* Controls Bar: Search & Filter Tabs */}
        <div style={{
          backgroundColor: '#FFFFFF',
          padding: '1.5rem',
          borderRadius: '4px',
          border: '1px solid #E8E2D8',
          marginBottom: '2.5rem',
          boxShadow: 'var(--shadow-subtle)'
        }}>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.2rem'
          }}>
            {/* Search Field */}
            <div style={{ position: 'relative', width: '100%' }}>
              <Search
                size={20}
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#888888'
                }}
              />
              <input
                type="text"
                className="form-control"
                placeholder="Search food by name or ingredient (e.g. Salmon, Ramen, Gyoza)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  paddingLeft: '2.8rem',
                  fontSize: '0.98rem',
                  height: '48px',
                  backgroundColor: '#FAF7F2'
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '1rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#888888',
                    cursor: 'pointer',
                    fontSize: '0.9rem',
                    fontWeight: 600
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              overflowX: 'auto',
              paddingBottom: '0.3rem',
              scrollbarWidth: 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#666666', fontSize: '0.85rem', fontWeight: 600, marginRight: '0.5rem', flexShrink: 0 }}>
                <SlidersHorizontal size={16} />
                <span>Category:</span>
              </div>
              {[...new Set([...CATEGORIES, ...(request.data ?? []).map(food => food.category)])].map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '0.5rem 1.2rem',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    borderRadius: '2px',
                    border: selectedCategory === cat ? '1px solid #C8102E' : '1px solid #E8E2D8',
                    backgroundColor: selectedCategory === cat ? '#C8102E' : '#FFFFFF',
                    color: selectedCategory === cat ? '#FFFFFF' : '#333333',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Result Summary Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: '#121212' }}>
            {selectedCategory === 'All' ? 'All Menu Items' : `${selectedCategory} Selection`}
            <span style={{ color: '#777777', fontWeight: 400, marginLeft: '0.5rem' }}>
              ({filteredFoods.length} {filteredFoods.length === 1 ? 'item' : 'items'})
            </span>
          </div>
        </div>

        <MenuRequestState {...request} />
        {/* Food Items Grid */}
        {request.loading || request.error ? null : filteredFoods.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '2rem'
          }}>
            {filteredFoods.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        ) : (
          /* Empty Search Fallback State */
          <div style={{
            backgroundColor: '#FFFFFF',
            border: '1px dashed #D0C8BC',
            borderRadius: '4px',
            padding: '4rem 2rem',
            textAlign: 'center',
            margin: '2rem 0'
          }}>
            <UtensilsCrossed size={48} color="#C8102E" style={{ marginBottom: '1rem' }} />
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>No dishes found</h3>
            <p style={{ color: '#777777', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
              We couldn't find any dish matching "{searchQuery}" in {selectedCategory}. Try searching for something else or resetting your filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="btn btn-primary btn-sm"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
