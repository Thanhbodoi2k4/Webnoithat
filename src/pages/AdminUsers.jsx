import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import AdminLayout from '../components/Admin/AdminLayout';
import styles from './AdminUsers.module.css';

export default function AdminUsers() {
  const { session } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5001/api/admin/users', {
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });
      const data = await response.json();
      setUsers(data.users || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      const response = await fetch(`http://127.0.0.1:5001/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });

      if (response.ok) {
        alert('Cập nhật thành công');
        fetchUsers();
      }
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  if (!session?.user || session.user.role !== 'admin') {
    return <div>Bạn không có quyền truy cập</div>;
  }

  return (
    <AdminLayout>
      <div className={styles.usersPage}>
        <h2>Quản Lý Người Dùng</h2>

        {loading ? (
          <p>Đang tải...</p>
        ) : users.length === 0 ? (
          <p>Không có người dùng nào</p>
        ) : (
          <div className={styles.usersTable}>
            <table>
              <thead>
                <tr>
                  <th>Tên</th>
                  <th>Email</th>
                  <th>Điện Thoại</th>
                  <th>Role</th>
                  <th>Ngày Tạo</th>
                  <th>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className={styles.userName}>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone || '—'}</td>
                    <td>
                      <span className={`${styles.roleBadge} ${styles[user.role]}`}>
                        {user.role === 'admin' ? '👤 Admin' : '👥 Customer'}
                      </span>
                    </td>
                    <td className={styles.date}>
                      {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                    </td>
                    <td className={styles.actions}>
                      {user.role === 'customer' ? (
                        <button
                          className={styles.promoteBtn}
                          onClick={() => handleRoleUpdate(user._id, 'admin')}
                          title="Nâng cấp lên Admin"
                        >
                          ⬆️ Nâng Cấp
                        </button>
                      ) : (
                        <button
                          className={styles.demoteBtn}
                          onClick={() => handleRoleUpdate(user._id, 'customer')}
                          title="Hạ xuống Customer"
                        >
                          ⬇️ Hạ Xuống
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
