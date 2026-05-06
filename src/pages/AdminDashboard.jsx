import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import AdminLayout from '../components/Admin/AdminLayout';
import styles from './AdminDashboard.module.css';

export default function AdminDashboard() {
  const { session } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('http://127.0.0.1:5001/api/admin/dashboard', {
          headers: {
            Authorization: `Bearer ${session?.token}`,
          },
        });
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    if (session?.token) fetchStats();
  }, [session?.token]);

  if (!session?.user || session.user.role !== 'admin') {
    return <div>Bạn không có quyền truy cập</div>;
  }

  return (
    <AdminLayout>
      <div className={styles.dashboard}>
        <h2>Bảng Điều Khiển</h2>

        {loading ? (
          <p>Đang tải...</p>
        ) : stats ? (
          <>
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>💰</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Tổng Doanh Thu</p>
                  <p className={styles.statValue}>
                    {(stats.totalRevenue / 1000000).toFixed(1)}M VNĐ
                  </p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🛒</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Tổng Đơn Hàng</p>
                  <p className={styles.statValue}>{stats.totalOrders}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>⏳</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Chờ Xác Nhận</p>
                  <p className={styles.statValue}>{stats.pendingOrders}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>✅</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Đã Giao</p>
                  <p className={styles.statValue}>{stats.completedOrders}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>📦</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Sản Phẩm</p>
                  <p className={styles.statValue}>{stats.totalProducts}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>⚠️</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Hàng Sắp Hết</p>
                  <p className={styles.statValue}>{stats.lowStockProducts}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>👥</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Tổng Khách Hàng</p>
                  <p className={styles.statValue}>{stats.totalCustomers}</p>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>🆕</div>
                <div className={styles.statContent}>
                  <p className={styles.statLabel}>Khách Mới Tháng Này</p>
                  <p className={styles.statValue}>{stats.newCustomersThisMonth}</p>
                </div>
              </div>
            </div>

            <div className={styles.chartsSection}>
              <div className={styles.revenueChart}>
                <h3>Doanh Thu Năm Nay (VNĐ)</h3>
                <div className={styles.monthlyStats}>
                  {stats.monthlyRevenue.map((item) => (
                    <div key={item._id} className={styles.monthBar}>
                      <div
                        className={styles.bar}
                        style={{
                          height: `${Math.min((item.revenue / Math.max(...stats.monthlyRevenue.map((r) => r.revenue))) * 200, 200)}px`,
                        }}
                      ></div>
                      <span className={styles.month}>{item._id}</span>
                      <span className={styles.value}>{(item.revenue / 1000000).toFixed(0)}M</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.topProducts}>
                <h3>Top Sản Phẩm Bán Chạy</h3>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Sản Phẩm</th>
                      <th>Số Lượng</th>
                      <th>Doanh Thu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topProducts.map((product, idx) => (
                      <tr key={idx}>
                        <td>{product.productName}</td>
                        <td>{product.totalSold}</td>
                        <td>{(product.totalRevenue / 1000000).toFixed(1)}M VNĐ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <p>Không thể tải dữ liệu</p>
        )}
      </div>
    </AdminLayout>
  );
}
