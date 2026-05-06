import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Heart,
  Home,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  PackageCheck,
  Phone,
  Save,
  UserRound,
} from 'lucide-react';
import { productCatalog } from '../data/products';
import { useAuth } from '../context/useAuth';
import { readCart, readWishlist } from '../utils/shopStorage';
import styles from './AccountPage.module.css';

const buildProfile = (user) => ({
  name: user.name || '',
  email: user.email || '',
  phone: user.phone || '',
  avatar: user.avatar || '',
  addresses: user.addresses?.length
    ? user.addresses
    : [
        {
          label: 'Nhà riêng',
          receiver: user.name || '',
          phone: user.phone || '',
          line1: '',
          ward: '',
          district: '',
          city: '',
          isDefault: true,
        },
      ],
  preferences: {
    favoriteStyle: user.preferences?.favoriteStyle || 'Modern Luxury',
    budgetRange: user.preferences?.budgetRange || '100 - 300 triệu',
    roomFocus: user.preferences?.roomFocus || 'Phòng khách',
    newsletter: user.preferences?.newsletter ?? true,
  },
});

const AccountPage = () => {
  const auth = useAuth();

  if (!auth.isAuthenticated) {
    return (
      <div className={styles.guestPage}>
        <div>
          <span>Customer Account</span>
          <h1>Đăng nhập để quản lý hồ sơ nội thất</h1>
          <p>Thông tin tài khoản, địa chỉ giao lắp, wishlist, giỏ hàng và yêu cầu tư vấn sẽ nằm tại đây.</p>
          <button type="button" onClick={() => auth.openAuthModal('login')}>
            Đăng nhập / Đăng ký
          </button>
        </div>
      </div>
    );
  }

  return <AccountContent key={auth.user.id || auth.user.email} auth={auth} />;
};

const AccountContent = ({ auth }) => {
  const { changePassword, logout, status, updateProfile, user } = auth;
  const [profile, setProfile] = useState(() => buildProfile(user));
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
  });
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  const wishlistProducts = useMemo(() => {
    const ids = new Set(readWishlist());
    return productCatalog.filter((product) => ids.has(product._id));
  }, []);

  const cartCount = useMemo(
    () => readCart().reduce((total, item) => total + Number(item.quantity || 1), 0),
    [],
  );

  const updateProfileField = (field) => (event) => {
    setProfile((current) => ({ ...current, [field]: event.target.value }));
  };

  const updatePreference = (field) => (event) => {
    const value = field === 'newsletter' ? event.target.checked : event.target.value;
    setProfile((current) => ({
      ...current,
      preferences: { ...current.preferences, [field]: value },
    }));
  };

  const updateAddress = (field) => (event) => {
    setProfile((current) => ({
      ...current,
      addresses: [{ ...current.addresses[0], [field]: event.target.value }],
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    try {
      const updated = await updateProfile({
        name: profile.name,
        phone: profile.phone,
        avatar: profile.avatar,
        addresses: profile.addresses,
        preferences: profile.preferences,
      });
      setProfileMessage(`Đã cập nhật hồ sơ cho ${updated.name}`);
      setTimeout(() => setProfileMessage(''), 5000);
    } catch {
      // Error is handled by auth status
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    try {
      await changePassword(passwordForm);
      setPasswordForm({ currentPassword: '', newPassword: '' });
      setPasswordMessage('Đã đổi mật khẩu thành công');
      setTimeout(() => setPasswordMessage(''), 5000);
    } catch {
      // Error is handled by auth status
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <section className={styles.heroPanel}>
          <div className={styles.avatar}>
            {profile.avatar ? <img src={profile.avatar} alt={profile.name} /> : <UserRound size={38} />}
          </div>
          <div>
            <span>Tài khoản khách hàng</span>
            <h1>{profile.name}</h1>
            <p>{profile.email}</p>
          </div>
          <button type="button" onClick={logout}>
            <LogOut size={18} />
            Đăng xuất
          </button>
        </section>

        <div className={styles.statsGrid}>
          <div>
            <Heart size={22} />
            <strong>{wishlistProducts.length}</strong>
            <span>Sản phẩm yêu thích</span>
          </div>
          <div>
            <PackageCheck size={22} />
            <strong>{cartCount}</strong>
            <span>Sản phẩm trong giỏ</span>
          </div>
          <div>
            <Bell size={22} />
            <strong>{profile.preferences.newsletter ? 'Bật' : 'Tắt'}</strong>
            <span>Email tư vấn</span>
          </div>
        </div>

        {status.error && <div className={`${styles.notice} ${styles.error}`}>{status.error}</div>}

        <div className={styles.layout}>
          <form className={styles.card} onSubmit={handleProfileSubmit}>
            <div className={styles.cardHeader}>
              <UserRound size={22} />
              <div>
                <span>Hồ sơ cá nhân</span>
                <h2>Thông tin liên hệ</h2>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Họ tên</span>
                <input value={profile.name} onChange={updateProfileField('name')} required />
              </label>
              <label>
                <span>Email</span>
                <input value={profile.email} disabled />
              </label>
              <label>
                <span>Số điện thoại</span>
                <input value={profile.phone} onChange={updateProfileField('phone')} />
              </label>
              <label>
                <span>Ảnh đại diện URL</span>
                <input value={profile.avatar} onChange={updateProfileField('avatar')} />
              </label>
            </div>

            <div className={styles.cardHeader}>
              <Home size={22} />
              <div>
                <span>Giao lắp</span>
                <h2>Địa chỉ mặc định</h2>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Người nhận</span>
                <input value={profile.addresses[0].receiver} onChange={updateAddress('receiver')} />
              </label>
              <label>
                <span>Số điện thoại nhận hàng</span>
                <input value={profile.addresses[0].phone} onChange={updateAddress('phone')} />
              </label>
              <label className={styles.full}>
                <span>Địa chỉ</span>
                <input value={profile.addresses[0].line1} onChange={updateAddress('line1')} />
              </label>
              <label>
                <span>Phường/Xã</span>
                <input value={profile.addresses[0].ward} onChange={updateAddress('ward')} />
              </label>
              <label>
                <span>Quận/Huyện</span>
                <input value={profile.addresses[0].district} onChange={updateAddress('district')} />
              </label>
              <label>
                <span>Tỉnh/Thành</span>
                <input value={profile.addresses[0].city} onChange={updateAddress('city')} />
              </label>
            </div>

            <div className={styles.cardHeader}>
              <MapPin size={22} />
              <div>
                <span>Sở thích nội thất</span>
                <h2>Cá nhân hóa tư vấn</h2>
              </div>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Phong cách yêu thích</span>
                <select value={profile.preferences.favoriteStyle} onChange={updatePreference('favoriteStyle')}>
                  <option>Modern Luxury</option>
                  <option>Art Deco</option>
                  <option>Nordic Zen</option>
                  <option>Executive</option>
                  <option>Warm Minimal</option>
                </select>
              </label>
              <label>
                <span>Ngân sách</span>
                <select value={profile.preferences.budgetRange} onChange={updatePreference('budgetRange')}>
                  <option>Dưới 100 triệu</option>
                  <option>100 - 300 triệu</option>
                  <option>300 - 700 triệu</option>
                  <option>Trên 700 triệu</option>
                </select>
              </label>
              <label>
                <span>Không gian ưu tiên</span>
                <select value={profile.preferences.roomFocus} onChange={updatePreference('roomFocus')}>
                  <option>Phòng khách</option>
                  <option>Phòng ngủ</option>
                  <option>Bếp & ăn</option>
                  <option>Văn phòng</option>
                  <option>Trọn gói căn hộ/villa</option>
                </select>
              </label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={profile.preferences.newsletter}
                  onChange={updatePreference('newsletter')}
                />
                Nhận email tư vấn, ưu đãi và nhắc lịch dự án
              </label>
            </div>

            {profileMessage && <div className={styles.notice}>{profileMessage}</div>}

            <button type="submit" className={styles.saveBtn} disabled={status.loading}>
              <Save size={18} />
              Lưu thay đổi
            </button>
          </form>

          <aside className={styles.sideColumn}>
            <form className={styles.card} onSubmit={handlePasswordSubmit}>
              <div className={styles.cardHeader}>
                <LockKeyhole size={22} />
                <div>
                  <span>Bảo mật</span>
                  <h2>Đổi mật khẩu</h2>
                </div>
              </div>
              <label>
                <span>Mật khẩu hiện tại</span>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))
                  }
                  required
                />
              </label>
              <label>
                <span>Mật khẩu mới</span>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))
                  }
                  minLength={8}
                  required
                />
              </label>
              {passwordMessage && <div className={styles.notice}>{passwordMessage}</div>}

              <button type="submit" className={styles.saveBtn} disabled={status.loading}>
                <LockKeyhole size={18} />
                Cập nhật mật khẩu
              </button>
            </form>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <Mail size={22} />
                <div>
                  <span>Email</span>
                  <h2>Trạng thái</h2>
                </div>
              </div>
              <p className={styles.muted}>
                Email đăng ký và quên mật khẩu sẽ gửi qua Gmail SMTP khi backend có `SMTP_USER` và
                `SMTP_APP_PASSWORD`.
              </p>
              <div className={styles.infoRows}>
                <span>
                  <Mail size={17} />
                  {profile.email}
                </span>
                <span>
                  <Phone size={17} />
                  {profile.phone || 'Chưa cập nhật số điện thoại'}
                </span>
              </div>
            </div>

            {wishlistProducts.length > 0 && (
              <div className={styles.card}>
                <div className={styles.cardHeader}>
                  <Heart size={22} />
                  <div>
                    <span>Wishlist</span>
                    <h2>Sản phẩm đã lưu</h2>
                  </div>
                </div>
                <div className={styles.wishlistList}>
                  {wishlistProducts.slice(0, 4).map((product) => (
                    <Link key={product._id} to={`/product/${product._id}`}>
                      <img src={product.images[0]} alt={product.name} />
                      <span>{product.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
