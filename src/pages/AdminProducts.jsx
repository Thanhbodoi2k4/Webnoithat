import { useEffect, useState } from 'react';
import { useAuth } from '../context/useAuth';
import AdminLayout from '../components/Admin/AdminLayout';
import styles from './AdminProducts.module.css';

export default function AdminProducts() {
  const { session } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    category: '',
    material: '',
    countInStock: '',
    images: [],
    isLimited: false,
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5001/api/admin/products', {
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });
      const data = await response.json();
      setProducts(data.products || []);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5001/api/categories');
      const data = await response.json();
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId
      ? `http://127.0.0.1:5001/api/admin/products/${editingId}`
      : 'http://127.0.0.1:5001/api/admin/products';
    const method = editingId ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert(editingId ? 'Cập nhật thành công' : 'Tạo sản phẩm thành công');
        setFormData({
          name: '',
          slug: '',
          description: '',
          price: '',
          category: categories.length > 0 ? categories[0].name : '',
          material: '',
          countInStock: '',
          images: [],
          isLimited: false,
        });
        setEditingId(null);
        setShowForm(false);
        fetchProducts();
      } else {
        alert('Có lỗi xảy ra');
      }
    } catch (error) {
      alert('Lỗi: ' + error.message);
    }
  };

  const handleEdit = (product) => {
    setFormData(product);
    setEditingId(product._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa sản phẩm này?')) return;

    try {
      const response = await fetch(`http://127.0.0.1:5001/api/admin/products/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${session?.token}`,
        },
      });

      if (response.ok) {
        alert('Xóa thành công');
        fetchProducts();
      } else {
        alert('Không thể xóa sản phẩm');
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
      <div className={styles.productsPage}>
        <div className={styles.header}>
          <h2>Quản Lý Sản Phẩm</h2>
          <button
            className={styles.addBtn}
            onClick={() => {
              setEditingId(null);
              setFormData({
                name: '',
                slug: '',
                description: '',
                price: '',
                category: categories.length > 0 ? categories[0].name : '',
                material: '',
                countInStock: '',
                images: [],
                isLimited: false,
              });
              setShowForm(!showForm);
            }}
          >
            ➕ {showForm && !editingId ? 'Hủy' : 'Thêm Sản Phẩm'}
          </button>
        </div>

        {showForm && (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Tên Sản Phẩm *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Slug (URL) *</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Giá (VNĐ) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Danh Mục *</label>
                <select name="category" value={formData.category} onChange={handleInputChange} required>
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Chất Liệu *</label>
                <input
                  type="text"
                  name="material"
                  value={formData.material}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Số Lượng Tồn Kho *</label>
                <input
                  type="number"
                  name="countInStock"
                  value={formData.countInStock}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroupFull}>
                <label>Mô Tả Chi Tiết *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows="4"
                  required
                ></textarea>
              </div>

              <div className={styles.formGroup}>
                <label>
                  <input
                    type="checkbox"
                    name="isLimited"
                    checked={formData.isLimited}
                    onChange={handleInputChange}
                  />
                  Sản phẩm Limited
                </label>
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.submitBtn}>
                {editingId ? '✏️ Cập Nhật' : '➕ Thêm Sản Phẩm'}
              </button>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setShowForm(false)}
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        <div className={styles.productsTable}>
          {loading ? (
            <p>Đang tải...</p>
          ) : products.length === 0 ? (
            <p>Không có sản phẩm nào</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Sản Phẩm</th>
                  <th>Danh Mục</th>
                  <th>Giá</th>
                  <th>Tồn Kho</th>
                  <th>Hạn</th>
                  <th>Hành Động</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td className={styles.productName}>{product.name}</td>
                    <td>{product.category}</td>
                    <td className={styles.price}>
                      {(product.price / 1000000).toFixed(1)}M VNĐ
                    </td>
                    <td>
                      <span className={product.countInStock < 5 ? styles.lowStock : ''}>
                        {product.countInStock}
                      </span>
                    </td>
                    <td>{product.isLimited ? '⭐ Limited' : '—'}</td>
                    <td className={styles.actions}>
                      <button
                        className={styles.editBtn}
                        onClick={() => handleEdit(product)}
                      >
                        ✏️
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(product._id)}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
