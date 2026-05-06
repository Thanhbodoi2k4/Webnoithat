import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import AdminLayout from '../components/Admin/AdminLayout';
import styles from './AdminOrders.module.css';

export default function AdminOrders() {
  const { session } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [filter]);

  const fetchOrders = async () => {
    try {
      const url =
        filter === 'all'
          ? 'http://127.0.0.1:5001/api/admin/orders'
          : `http://127.0.0.1:5001/api/admin/orders?status=${filter}`;
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });
      const data = await response.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const response = await fetch(`http://127.0.0.1:5001/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        alert('Cập nhật thành công');
        fetchOrders();
        setSelectedOrder(null);
      }
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  if (!session?.user || session.user.role !== 'admin') {
    return <div>Bạn không có quyền truy cập</div>;
  }

  const statuses = ['Chờ xác nhận', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Đã hủy'];

  return (
    <AdminLayout>
      <div className={styles.ordersPage}>
        <div className={styles.header}>
          <h2>Quản Lý Đơn Hàng</h2>
          <div className={styles.filters}>
            {['all', ...statuses].map((status) => (
              <button
                key={status}
                className={`${styles.filterBtn} ${filter === status ? styles.active : ''}`}
                onClick={() => setFilter(status)}
              >
                {status === 'all' ? 'Tất Cả' : status}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p>Đang tải...</p>
        ) : orders.length === 0 ? (
          <p>Không có đơn hàng nào</p>
        ) : (
          <div className={styles.ordersGrid}>
            {orders.map((order) => (
              <div key={order._id} className={styles.orderCard}>
                <div className={styles.cardHeader}>
                  <div>
                    <h3>Đơn #{order.orderNumber}</h3>
                    <p>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                  </div>
                  <span className={`${styles.statusBadge} ${styles[order.status.replace(/\s+/g, '')]}`}>
                    {order.status}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.info}>
                    <p>
                      <strong>Khách Hàng:</strong> {order.user?.name}
                    </p>
                    <p>
                      <strong>Email:</strong> {order.user?.email}
                    </p>
                    <p>
                      <strong>Phone:</strong> {order.user?.phone || 'N/A'}
                    </p>
                  </div>

                  <div className={styles.items}>
                    <p>
                      <strong>Số Lượng Sản Phẩm:</strong> {order.items.length}
                    </p>
                    <ul>
                      {order.items.map((item, idx) => (
                        <li key={idx}>
                          {item.productName} x{item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={styles.footer}>
                    <p>
                      <strong>Tổng Tiền:</strong>
                      <span>{(order.totalAmount / 1000000).toFixed(1)}M VNĐ</span>
                    </p>
                    <p>
                      <strong>Thanh Toán:</strong>
                      <span className={styles[order.paymentStatus.replace(/\s+/g, '')]}>
                        {order.paymentStatus}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  className={styles.detailBtn}
                  onClick={() => setSelectedOrder(order)}
                >
                  Chi Tiết
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedOrder && (
          <div className={styles.modalOverlay} onClick={() => setSelectedOrder(null)}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div className={styles.modalHeader}>
                <h3>Đơn Hàng #{selectedOrder.orderNumber}</h3>
                <button className={styles.closeBtn} onClick={() => setSelectedOrder(null)}>
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                <section>
                  <h4>Thông Tin Đơn Hàng</h4>
                  <p>
                    <strong>Trạng Thái:</strong> {selectedOrder.status}
                  </p>
                  <p>
                    <strong>Thanh Toán:</strong> {selectedOrder.paymentStatus}
                  </p>
                  <p>
                    <strong>Ngày Tạo:</strong>{' '}
                    {new Date(selectedOrder.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                  {selectedOrder.notes && (
                    <p>
                      <strong>Ghi Chú:</strong> {selectedOrder.notes}
                    </p>
                  )}
                </section>

                <section>
                  <h4>Thông Tin Giao Hàng</h4>
                  <p>
                    <strong>Người Nhận:</strong> {selectedOrder.shippingAddress?.receiver}
                  </p>
                  <p>
                    <strong>Điện Thoại:</strong> {selectedOrder.shippingAddress?.phone}
                  </p>
                  <p>
                    <strong>Địa Chỉ:</strong>{' '}
                    {`${selectedOrder.shippingAddress?.line1}, ${selectedOrder.shippingAddress?.ward}, ${selectedOrder.shippingAddress?.district}, ${selectedOrder.shippingAddress?.city}`}
                  </p>
                </section>

                <section>
                  <h4>Chi Tiết Sản Phẩm</h4>
                  <table className={styles.itemsTable}>
                    <thead>
                      <tr>
                        <th>Sản Phẩm</th>
                        <th>Số Lượng</th>
                        <th>Giá</th>
                        <th>Tổng</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.productName}</td>
                          <td>{item.quantity}</td>
                          <td>{(item.price / 1000000).toFixed(1)}M VNĐ</td>
                          <td>
                            {((item.price * item.quantity) / 1000000).toFixed(1)}M VNĐ
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className={styles.totalAmount}>
                    <strong>Tổng Cộng:</strong>
                    <span>{(selectedOrder.totalAmount / 1000000).toFixed(1)}M VNĐ</span>
                  </div>
                </section>

                <section>
                  <h4>Cập Nhật Trạng Thái</h4>
                  <div className={styles.statusButtons}>
                    {statuses.map((status) => (
                      <button
                        key={status}
                        className={`${styles.statusBtn} ${selectedOrder.status === status ? styles.active : ''}`}
                        onClick={() => handleStatusUpdate(selectedOrder._id, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
