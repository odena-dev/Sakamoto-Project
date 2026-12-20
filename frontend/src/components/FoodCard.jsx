import DishImage from "./DishImage";
import { Link } from 'react-router-dom';
import { Plus, Eye } from 'lucide-react';
import { formatPrice } from '../data/foodData';
import { useCart } from '../hooks/useCart';

export default function FoodCard({ food }) {
  const { addToCart, syncing } = useCart();

  return (
    <div className="food-card">
      <div className="food-card-img-wrapper">
        <DishImage dishId={food.id} src={food.image} alt={food.name} className="food-card-img" loading="lazy" />
        <div className="food-card-badges">
          <span className="badge-category">{food.category}</span>
          
        </div>
      </div>

      <div className="food-card-body">
        <div className="food-card-header">
          <h3 className="food-card-title">{food.name}</h3>
        </div>
        <div className="food-card-japanese">{food.japaneseName}</div>
        <p className="food-card-desc">{food.description}</p>

        <div className="food-card-footer">
          <div className="food-card-price">{formatPrice(food.price)}</div>
          <div style={{ display: 'flex', gap: '0.4rem' }}>
            <Link
              to={`/menu/${food.id}`}
              className="btn btn-secondary btn-sm"
              title="View food details"
              style={{ padding: '0.45rem 0.65rem' }}
            >
              <Eye size={15} />
            </Link>
            <button
              disabled={!food.available || syncing}
              onClick={() => addToCart(food, 1)}
              className="btn btn-primary btn-sm"
              title="Add to Cart"
            >
              <Plus size={15} />
              <span>{food.available ? 'Add' : 'Unavailable'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
