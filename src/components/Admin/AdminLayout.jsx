import { useAuth } from '../../context/useAuth';
import './AdminLayout.module.css';
import styles from './AdminLayout.module.css';
import { useNavigate } from 'react-router-dom';

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className={styles.adminContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>🏢 Admin Panel</h2>
          <p>Nội Thất Đình Thanh</p>
        </div>

        <nav className={styles.sidebarNav}>
          <a href="/admin" className={styles.navItem}>
            <span>📊</span> Bảng Điều Khiển
          </a>
          <a href="/admin/categories" className={styles.navItem}>
            <span>🏷️</span> Danh Mục
          </a>
          <a href="/admin/products" className={styles.navItem}>
            <span>📦</span> Sản Phẩm
          </a>
          <a href="/admin/orders" className={styles.navItem}>
            <span>🛒</span> Đơn Hàng
          </a>
          <a href="/admin/users" className={styles.navItem}>
            <span>👥</span> Người Dùng
          </a>
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userInfo}>
            <p>👤 {user?.name}</p>
            <span>{user?.email}</span>
          </div>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            Đăng Xuất
          </button>
        </div>
      </aside>

      <main className={styles.adminMain}>
        <header className={styles.adminHeader}>
          <h1>Quản Lý Nội Thất Đình Thanh</h1>
          <div className={styles.headerRight}>
            <span>👤 {user?.name}</span>
          </div>
        </header>

        <div className={styles.adminContent}>{children}</div>
      </main>
    </div>
  );
}
