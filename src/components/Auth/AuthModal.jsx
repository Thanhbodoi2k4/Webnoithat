import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, LockKeyhole, Mail, MessagesSquare, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import styles from './AuthModal.module.css';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;

const loadScript = (src, id) =>
  new Promise((resolve, reject) => {
    if (document.getElementById(id)) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.id = id;
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

const parseGoogleJwt = (token) => {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload.replaceAll('-', '+').replaceAll('_', '/')));
    return {
      name: decoded.name,
      email: decoded.email,
      avatar: decoded.picture,
    };
  } catch {
    return null;
  }
};

const AuthModal = () => {
  const navigate = useNavigate();
  const {
    authModal,
    forgotPassword,
    login,
    loginWithProvider,
    openAuthModal,
    register,
    status,
    session,
  } = useAuth();
  const mode = authModal || 'login';
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [localMessage, setLocalMessage] = useState('');

  const close = () => openAuthModal(null);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalMessage('');
try {
        const result = await login({ email: form.email, password: form.password });
        if (result?.user?.role === 'admin') {
          setTimeout(() => {
            navigate('/admin');
          }, 100);
        }
      } catch (error) {
        console.error('Login error:', error);
      }
    if (mode === 'login') {
      await login({ email: form.email, password: form.password });
      return;
    }

    if (mode === 'register') {
      await register(form);
      return;
    }

    const result = await forgotPassword(form.email);
    setLocalMessage(result.message || 'Đã gửi hướng dẫn khôi phục mật khẩu');
  };

  const handleGoogle = async () => {
    setLocalMessage('');

    if (!googleClientId) {
      alert('Tính năng đăng nhập Google chưa được cấu hình. Vui lòng thêm VITE_GOOGLE_CLIENT_ID vào file .env');
      return;
    }

    await loadScript('https://accounts.google.com/gsi/client', 'google-identity-services');
    window.google.accounts.id.initialize({
      client_id: googleClientId,
      callback: async (response) => {
        await loginWithProvider({
          provider: 'google',
          credential: response.credential,
          profile: parseGoogleJwt(response.credential),
        });
      },
    });
    window.google.accounts.id.prompt();
  };

  const handleFacebook = async () => {
    setLocalMessage('');

    if (!facebookAppId) {
      alert('Tính năng đăng nhập Facebook chưa được cấu hình. Vui lòng thêm VITE_FACEBOOK_APP_ID vào file .env');
      return;
    }

    await loadScript('https://connect.facebook.net/en_US/sdk.js', 'facebook-sdk');
    window.FB.init({
      appId: facebookAppId,
      cookie: true,
      xfbml: false,
      version: 'v20.0',
    });
    window.FB.login(
      (response) => {
        if (response.authResponse?.accessToken) {
          window.FB.api('/me', { fields: 'name,email,picture' }, (profileResponse) => {
            loginWithProvider({
              provider: 'facebook',
              accessToken: response.authResponse.accessToken,
              profile: { 
                name: profileResponse.name || 'Người dùng Facebook',
                email: profileResponse.email,
                avatar: profileResponse.picture?.data?.url
              },
            });
          });
        }
      },
      { scope: 'public_profile,email' },
    );
  };

  const title = {
    login: 'Đăng nhập tài khoản',
    register: 'Tạo tài khoản khách hàng',
    forgot: 'Khôi phục mật khẩu',
  }[mode];

  const subtitle = {
    login: 'Theo dõi giỏ hàng, báo giá, wishlist và hồ sơ nội thất của bạn.',
    register: 'Nhận email chào mừng, lưu sản phẩm yêu thích và gửi brief nhanh hơn.',
    forgot: 'Nhập email, hệ thống sẽ gửi liên kết đặt lại mật khẩu vào Gmail của bạn khi SMTP đã cấu hình.',
  }[mode];

  return (
    <AnimatePresence>
      {authModal && (
        <motion.div
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={styles.modal}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
          >
            <button type="button" className={styles.closeBtn} onClick={close} aria-label="Đóng đăng nhập">
              <X size={20} />
            </button>

            <div className={styles.visual}>
              <span>Đình Thanh Account</span>
              <h2>Không gian riêng cho khách hàng cao cấp</h2>
              <p>Quản lý hồ sơ, yêu thích, địa chỉ giao lắp và yêu cầu tư vấn trong một nơi.</p>
            </div>

            <div className={styles.content}>
              <span className={styles.kicker}>{mode === 'forgot' ? 'Password care' : 'Customer lounge'}</span>
              <h2>{title}</h2>
              <p>{subtitle}</p>

              {mode !== 'forgot' && (
                <div className={styles.socialGrid}>
                  <button type="button" onClick={handleGoogle} disabled={status.loading} className={styles.googleBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Google
                  </button>
                  <button type="button" onClick={handleFacebook} disabled={status.loading} className={styles.facebookBtn}>
                    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#1877F2"/>
                    </svg>
                    Facebook
                  </button>
                </div>
              )}

              {mode !== 'forgot' && <div className={styles.divider}>hoặc dùng email</div>}

              <form className={styles.form} onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <>
                    <label>
                      <UserRound size={18} />
                      <input value={form.name} onChange={updateField('name')} placeholder="Họ tên" required />
                    </label>
                    <label>
                      <UserRound size={18} />
                      <input value={form.phone} onChange={updateField('phone')} placeholder="Số điện thoại" />
                    </label>
                  </>
                )}

                <label>
                  <Mail size={18} />
                  <input
                    type="email"
                    value={form.email}
                    onChange={updateField('email')}
                    placeholder="Email / Gmail"
                    required
                  />
                </label>

                {mode !== 'forgot' && (
                  <label>
                    <LockKeyhole size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={updateField('password')}
                      placeholder={mode === 'register' ? 'Mật khẩu tối thiểu 8 ký tự' : 'Mật khẩu'}
                      required
                      minLength={8}
                    />
                    <button type="button" onClick={() => setShowPassword((value) => !value)}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </label>
                )}

                {(status.error || localMessage || status.message) && (
                  <div className={`${styles.notice} ${status.error ? styles.error : ''}`}>
                    {status.error || localMessage || status.message}
                  </div>
                )}

                <button type="submit" className={styles.submitBtn} disabled={status.loading}>
                  {status.loading
                    ? 'Đang xử lý...'
                    : mode === 'login'
                      ? 'Đăng nhập'
                      : mode === 'register'
                        ? 'Đăng ký'
                        : 'Gửi email khôi phục'}
                </button>
              </form>

              <div className={styles.switcher}>
                {mode !== 'login' && <button onClick={() => openAuthModal('login')}>Đã có tài khoản</button>}
                {mode !== 'register' && <button onClick={() => openAuthModal('register')}>Tạo tài khoản mới</button>}
                {mode !== 'forgot' && <button onClick={() => openAuthModal('forgot')}>Quên mật khẩu?</button>}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AuthModal;
