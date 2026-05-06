import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
const SESSION_KEY = 'dt-auth-session';
const LOCAL_USERS_KEY = 'dt-local-users';
const RESET_KEY = 'dt-local-reset-tokens';

const api = axios.create({
  baseURL: API_URL,
  timeout: 2500,
});

const readJson = (key, fallback) => {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

const createLocalToken = () => `local-${crypto.randomUUID()}`;

const getLocalUsers = () => readJson(LOCAL_USERS_KEY, []);
const saveLocalUsers = (users) => writeJson(LOCAL_USERS_KEY, users);

const sanitizeLocalUser = (user) => {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

const createDefaultProfile = ({ name, email, phone = '', provider = 'local', avatar = '' }) => ({
  id: crypto.randomUUID(),
  name,
  email: String(email).toLowerCase().trim(),
  phone,
  avatar,
  provider,
  role: 'customer',
  emailVerified: provider !== 'local',
  addresses: [
    {
      label: 'Nhà riêng',
      receiver: name,
      phone,
      line1: '',
      ward: '',
      district: '',
      city: '',
      isDefault: true,
    },
  ],
  preferences: {
    favoriteStyle: 'Modern Luxury',
    budgetRange: '100 - 300 triệu',
    roomFocus: 'Phòng khách',
    newsletter: true,
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const handleApi = async (request, fallback) => {
  try {
    const { data } = await request();
    return { ...data, source: 'api' };
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || 'Yêu cầu không thành công', { cause: error });
    }

    return fallback();
  }
};

const createSession = (user) => ({
  user: sanitizeLocalUser(user),
  token: createLocalToken(),
  source: 'local',
});

export const readSession = () => readJson(SESSION_KEY, null);

export const saveSession = (session) => writeJson(SESSION_KEY, session);

export const clearSession = () => window.localStorage.removeItem(SESSION_KEY);

export const registerUser = (payload) =>
  handleApi(
    () => api.post('/auth/register', payload),
    () => {
      const users = getLocalUsers();
      const email = payload.email.toLowerCase().trim();

      if (users.some((user) => user.email === email)) {
        throw new Error('Email này đã được đăng ký trong demo local');
      }

      if (!payload.password || payload.password.length < 8) {
        throw new Error('Mật khẩu cần tối thiểu 8 ký tự');
      }

      const user = {
        ...createDefaultProfile({
          name: payload.name,
          email,
          phone: payload.phone,
        }),
        password: payload.password,
      };

      saveLocalUsers([...users, user]);
      console.info('[Local email preview] Welcome email sent to', email);
      return createSession(user);
    },
  );

export const loginUser = (payload) =>
  handleApi(
    () => api.post('/auth/login', payload),
    () => {
      const email = payload.email.toLowerCase().trim();
      const user = getLocalUsers().find((item) => item.email === email && item.password === payload.password);

      if (!user) {
        throw new Error('Email hoặc mật khẩu không đúng');
      }

      return createSession(user);
    },
  );

export const requestPasswordReset = (email) =>
  handleApi(
    () => api.post('/auth/forgot-password', { email }),
    () => {
      const users = getLocalUsers();
      const normalized = email.toLowerCase().trim();
      const user = users.find((item) => item.email === normalized);

      if (user) {
        const resets = readJson(RESET_KEY, {});
        const token = crypto.randomUUID().replaceAll('-', '');
        resets[token] = { userId: user.id, expiresAt: Date.now() + 30 * 60 * 1000 };
        writeJson(RESET_KEY, resets);
        console.info('[Local reset link]', `${window.location.origin}/reset-password/${token}`);
      }

      return {
        message: 'Nếu email tồn tại, hệ thống đã gửi liên kết đặt lại mật khẩu',
        source: 'local',
      };
    },
  );

export const resetPassword = ({ token, password }) =>
  handleApi(
    () => api.post('/auth/reset-password', { token, password }),
    () => {
      const resets = readJson(RESET_KEY, {});
      const reset = resets[token];

      if (!reset || reset.expiresAt < Date.now()) {
        throw new Error('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
      }

      const users = getLocalUsers();
      const nextUsers = users.map((user) =>
        user.id === reset.userId ? { ...user, password, updatedAt: new Date().toISOString() } : user,
      );
      const user = nextUsers.find((item) => item.id === reset.userId);
      delete resets[token];
      saveLocalUsers(nextUsers);
      writeJson(RESET_KEY, resets);
      return createSession(user);
    },
  );

export const fetchCurrentUser = (token) =>
  handleApi(
    () => api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } }),
    () => {
      const session = readSession();
      if (!session?.user) throw new Error('Chưa đăng nhập');
      return { user: session.user, source: 'local' };
    },
  );

export const updateCurrentUser = (token, payload) =>
  handleApi(
    () => api.put('/auth/me', payload, { headers: { Authorization: `Bearer ${token}` } }),
    () => {
      const session = readSession();
      if (!session?.user) throw new Error('Chưa đăng nhập');

      const nextUser = {
        ...session.user,
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      const users = getLocalUsers().map((user) => (user.id === nextUser.id ? { ...user, ...nextUser } : user));
      saveLocalUsers(users);
      const nextSession = { ...session, user: nextUser };
      saveSession(nextSession);
      return { user: nextUser, source: 'local' };
    },
  );

export const changeCurrentPassword = (token, payload) =>
  handleApi(
    () => api.put('/auth/password', payload, { headers: { Authorization: `Bearer ${token}` } }),
    () => {
      const session = readSession();
      const users = getLocalUsers();
      const user = users.find((item) => item.id === session?.user?.id);

      if (!user || user.password !== payload.currentPassword) {
        throw new Error('Mật khẩu hiện tại không đúng');
      }

      if (!payload.newPassword || payload.newPassword.length < 8) {
        throw new Error('Mật khẩu mới cần tối thiểu 8 ký tự');
      }

      saveLocalUsers(
        users.map((item) => (item.id === user.id ? { ...item, password: payload.newPassword } : item)),
      );
      return { message: 'Đã đổi mật khẩu thành công', source: 'local' };
    },
  );

export const oauthLogin = ({ provider, profile, credential, accessToken }) =>
  handleApi(
    () => api.post('/auth/oauth', { provider, profile, credential, accessToken }),
    () => {
      const users = getLocalUsers();
      const email = profile?.email || `${provider}-${crypto.randomUUID()}@demo.local`;
      const normalized = email.toLowerCase().trim();
      let user = users.find((item) => item.email === normalized);

      if (!user) {
        user = createDefaultProfile({
          name: profile?.name || (provider === 'google' ? 'Google Customer' : 'Facebook Customer'),
          email: normalized,
          avatar: profile?.avatar,
          provider,
        });
        saveLocalUsers([...users, user]);
      }

      return createSession(user);
    },
  );

export const getApiUrl = () => API_URL;

export default api;
