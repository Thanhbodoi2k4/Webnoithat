import { useState, useEffect } from 'react';
import authApi from '../utils/authApi';
import AdminLayout from '../components/Admin/AdminLayout';
import styles from './AdminCategories.module.css';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await authApi.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      alert('Không thể tải danh sách danh mục');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'name' && !isEditing
        ? {
            slug: value
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[đĐ]/g, 'd')
              .replace(/([^0-9a-z-\s])/g, '')
              .replace(/(\s+)/g, '-')
              .replace(/-+/g, '-')
              .replace(/^-+|-+$/g, ''),
          }
        : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await authApi.put(`/categories/${editingId}`, formData);
        alert('Cập nhật danh mục thành công');
      } else {
        await authApi.post('/categories', formData);
        alert('Thêm danh mục thành công');
      }
      fetchCategories();
      resetForm();
    } catch (error) {
      alert(error.response?.data?.message || 'Có lỗi xảy ra');
    }
  };

  const handleEdit = (category) => {
    setIsEditing(true);
    setEditingId(category._id);
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
      try {
        await authApi.delete(`/categories/${id}`);
        alert('Xóa danh mục thành công');
        fetchCategories();
      } catch (error) {
        alert(error.response?.data?.message || 'Có lỗi xảy ra khi xóa');
      }
    }
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      name: '',
      slug: '',
      description: '',
    });
  };

  return (
    <AdminLayout>
      <div className={styles.categoriesPage}>
        <div className={styles.header}>
          <h2>Quản Lý Danh Mục</h2>
          <button className={styles.addBtn} onClick={resetForm}>
            + Thêm Danh Mục Mới
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <h3>{isEditing ? 'Sửa Danh Mục' : 'Thêm Danh Mục Mới'}</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Tên danh mục</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Slug (URL)</label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Mô tả</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="3"
              />
            </div>
          </div>

          <div className={styles.formActions}>
            <button type="submit" className={styles.submitBtn}>
              {isEditing ? 'Cập Nhật' : 'Thêm Mới'}
            </button>
            {isEditing && (
              <button type="button" className={styles.cancelBtn} onClick={resetForm}>
                Hủy
              </button>
            )}
          </div>
        </form>

        <div className={styles.categoriesTable}>
          <table>
            <thead>
              <tr>
                <th>Tên Danh Mục</th>
                <th>Slug</th>
                <th>Mô Tả</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category._id}>
                  <td>
                    <div className={styles.categoryName}>{category.name}</div>
                  </td>
                  <td>{category.slug}</td>
                  <td>{category.description}</td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.editBtn}
                        onClick={() => handleEdit(category)}
                        title="Sửa"
                      >
                        ✏️
                      </button>
                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleDelete(category._id)}
                        title="Xóa"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center' }}>
                    Chưa có danh mục nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}
