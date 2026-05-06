import { Routes, Route } from 'react-router-dom';
import AuthModal from './components/Auth/AuthModal';
import Navbar from './components/Layout/Navbar';
import AccountPage from './pages/AccountPage';
import HomePage from './pages/HomePage';
import ProductDetail from './pages/ProductDetail';
import ResetPasswordPage from './pages/ResetPasswordPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import AdminUsers from './pages/AdminUsers';
import './App.css';

function App() {
  return (
    <div className="app">
      <Routes>
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/categories" element={<AdminCategories />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/orders" element={<AdminOrders />} />
        <Route path="/admin/users" element={<AdminUsers />} />

        {/* Public Routes */}
        <Route
          path="*"
          element={
            <>
              <Navbar />
              <main>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/product/:id" element={<ProductDetail />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
                </Routes>
              </main>
              <AuthModal />

              <footer className="site-footer">
                <div>
                  <span>ĐÌNH THANH</span>
                  <strong>Nội thất cao cấp, thiết kế trọn gói, sản xuất theo dự án</strong>
                </div>
                <p>© 2026 Nội Thất Đình Thanh. Đẳng cấp không gian sống.</p>
              </footer>
            </>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
