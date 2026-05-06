import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import styles from './ResetPasswordPage.module.css';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { completeResetPassword, status } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError('');

    if (password !== confirm) {
      setLocalError('Mật khẩu xác nhận chưa khớp');
      return;
    }

    await completeResetPassword({ token, password });
    setDone(true);
    setTimeout(() => navigate('/account'), 900);
  };

  return (
    <div className={styles.page}>
      <form className={styles.panel} onSubmit={handleSubmit}>
        <span>Password reset</span>
        <h1>Đặt lại mật khẩu</h1>
        <p>Nhập mật khẩu mới cho tài khoản Nội Thất Đình Thanh. Liên kết email có hiệu lực theo cấu hình backend.</p>

        <label>
          <LockKeyhole size={18} />
          <input
            type={show ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Mật khẩu mới tối thiểu 8 ký tự"
            minLength={8}
            required
          />
          <button type="button" onClick={() => setShow((value) => !value)}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>

        <label>
          <LockKeyhole size={18} />
          <input
            type={show ? 'text' : 'password'}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            minLength={8}
            required
          />
        </label>

        {(status.error || localError || done) && (
          <div className={`${styles.notice} ${status.error || localError ? styles.error : ''}`}>
            {status.error || localError || 'Đã đặt lại mật khẩu, đang chuyển tới tài khoản...'}
          </div>
        )}

        <button type="submit" className={styles.submitBtn} disabled={status.loading}>
          {status.loading ? 'Đang xử lý...' : 'Cập nhật mật khẩu'}
        </button>
        <Link to="/">Quay lại trang chủ</Link>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
