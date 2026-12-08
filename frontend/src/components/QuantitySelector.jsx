import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ quantity, onIncrease, onDecrease, min = 1, disabled = false }) {
  return (
    <div className="quantity-selector">
      <button
        type="button"
        className="qty-btn"
        onClick={onDecrease}
        disabled={disabled || quantity <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={16} />
      </button>
      <span className="qty-val">{quantity}</span>
      <button
        type="button"
        className="qty-btn"
        onClick={onIncrease}
        aria-label="Increase quantity"
        disabled={disabled}
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
