import AuthProvider from './context/AuthProvider';
import RequireAccount from './components/RequireAccount';
import AccountPage from './pages/AccountPage';
import ProfilePage from './pages/ProfilePage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import FoodDetailPage from './pages/FoodDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import ConfirmationPage from './pages/ConfirmationPage';

// Scroll to top automatically on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
      <CartProvider>
        <ScrollToTop />
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flexGrow: 1 }}>
            <Routes>
              <Route path="/login" element={<AccountPage key="login" />} />
              <Route path="/register" element={<AccountPage key="register" register />} />
              <Route path="/profile" element={<RequireAccount><ProfilePage /></RequireAccount>} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/orders" element={<RequireAccount><section className="container" style={{ padding: '3rem' }}><h1>Orders</h1><p>Order history will be available in the Orders milestone.</p></section></RequireAccount>} />
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/menu/:id" element={<FoodDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<RequireAccount verified><CheckoutPage /></RequireAccount>} />
              <Route path="/confirmation" element={<ConfirmationPage />} />
            </Routes>
          </main>
          <Footer />
          <Toast />
        </div>
      </CartProvider>
      </AuthProvider>
    </Router>
  );
}
