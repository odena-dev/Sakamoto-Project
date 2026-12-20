import {OrdersPage,OrderDetail} from './pages/OrdersPage';
import './account.css';
import './orders.css';
import './admin.css';
import {AdminLayout,AdminMenuList,AdminDishForm} from './pages/AdminMenuPage';
import AuthProvider from './context/AuthProvider';
import RequireAccount from './components/RequireAccount';
import AccountPage from './pages/AccountPage';
import ProfilePage from './pages/ProfilePage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import CartScope from './context/CartScope';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';

import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import FoodDetailPage from './pages/FoodDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';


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
      <CartScope>
        <ScrollToTop />
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flexGrow: 1 }}>
            <Routes>
              <Route path="/admin" element={<AdminLayout />}><Route index element={<AdminMenuList />} /><Route path="orders" element={<OrdersPage admin />} /><Route path="orders/:id" element={<OrderDetail admin />} /><Route path="new" element={<AdminDishForm key="new" />} /><Route path=":id/edit" element={<AdminDishForm key="edit" />} /></Route>
              <Route path="/login" element={<AccountPage key="login" />} />
              <Route path="/register" element={<AccountPage key="register" register />} />
              <Route path="/profile" element={<RequireAccount><ProfilePage /></RequireAccount>} />
              <Route path="/verify-email" element={<VerifyEmailPage />} />
              <Route path="/orders" element={<RequireAccount><OrdersPage /></RequireAccount>} />
              <Route path="/orders/:id" element={<RequireAccount><OrderDetail /></RequireAccount>} />

              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/menu/:id" element={<FoodDetailPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<RequireAccount verified><CheckoutPage /></RequireAccount>} />
              <Route path="/confirmation" element={<RequireAccount><OrderDetail callback /></RequireAccount>} />
            </Routes>
          </main>
          <Footer />
          <Toast />
        </div>
      </CartScope>
      </AuthProvider>
    </Router>
  );
}
