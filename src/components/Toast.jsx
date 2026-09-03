import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Toast() {
  const { toast } = useCart();

  if (!toast) return null;

  return (
    <div className="toast-container">
      <div className="toast">
        <CheckCircle2 size={20} color="#4CAF50" />
        <span>{toast}</span>
      </div>
    </div>
  );
}
