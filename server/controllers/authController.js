const crypto = require('crypto');
const User = require('../models/userModel');
const { hashPassword, verifyPassword, hashToken } = require('../utils/password');
const { signToken } = require('../utils/token');
const { sendResetPasswordEmail, sendWelcomeEmail } = require('../utils/emailService');

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar,
  provider: user.provider,
  role: user.role,
  emailVerified: user.emailVerified,
  addresses: user.addresses || [],
  preferences: user.preferences || {},
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const issueSession = (user) => ({
  user: sanitizeUser(user),
  token: signToken({ id: user._id.toString(), role: user.role }),
});

const getResetUrl = (token) => {
  const clientUrl = process.env.CLIENT_URL || 'http://127.0.0.1:5173';
  return `${clientUrl.replace(/\/$/, '')}/reset-password/${token}`;
};

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ tên, email và mật khẩu' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Mật khẩu cần tối thiểu 8 ký tự' });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      return res.status(409).json({ message: 'Email này đã được đăng ký' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone,
      passwordHash: await hashPassword(password),
      emailVerified: false,
      provider: 'local',
    });

    sendWelcomeEmail(user).catch((error) => console.error('Welcome email error:', error.message));
    return res.status(201).json(issueSession(user));
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Không thể đăng ký tài khoản' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Vui lòng nhập email và mật khẩu' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    const valid = user?.passwordHash ? await verifyPassword(password, user.passwordHash) : false;

    if (!user || !valid) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    user.lastLoginAt = new Date();
    await user.save();
    return res.json(issueSession(user));
  } catch {
    return res.status(500).json({ message: 'Không thể đăng nhập' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: 'Vui lòng nhập email cần khôi phục' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });

    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.resetPasswordTokenHash = hashToken(resetToken);
      user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
      await user.save();

      await sendResetPasswordEmail(user, getResetUrl(resetToken));
    }

    return res.json({
      message: 'Nếu email tồn tại, hệ thống đã gửi liên kết đặt lại mật khẩu',
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Không thể gửi email đặt lại mật khẩu' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ message: 'Thiếu token hoặc mật khẩu mới' });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ message: 'Mật khẩu cần tối thiểu 8 ký tự' });
    }

    const user = await User.findOne({
      resetPasswordTokenHash: hashToken(token),
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn' });
    }

    user.passwordHash = await hashPassword(password);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    user.provider = user.provider || 'local';
    await user.save();

    return res.json(issueSession(user));
  } catch {
    return res.status(500).json({ message: 'Không thể đặt lại mật khẩu' });
  }
};

const getMe = async (req, res) => {
  return res.json({ user: sanitizeUser(req.user) });
};

const updateMe = async (req, res) => {
  const allowed = ['name', 'phone', 'avatar', 'addresses', 'preferences'];

  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      req.user[field] = req.body[field];
    }
  });

  await req.user.save();
  return res.json({ user: sanitizeUser(req.user) });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);

  if (!user?.passwordHash) {
    return res.status(400).json({ message: 'Tài khoản OAuth chưa có mật khẩu nội bộ' });
  }

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ message: 'Mật khẩu hiện tại không đúng' });
  }

  if (!newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: 'Mật khẩu mới cần tối thiểu 8 ký tự' });
  }

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
  return res.json({ message: 'Đã đổi mật khẩu thành công' });
};

const getGoogleProfile = async (credential) => {
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`);
  if (!response.ok) throw new Error('Google credential không hợp lệ');
  const data = await response.json();
  return {
    provider: 'google',
    providerId: data.sub,
    name: data.name,
    email: data.email,
    avatar: data.picture,
    emailVerified: data.email_verified === 'true' || data.email_verified === true,
  };
};

const getFacebookProfile = async (accessToken) => {
  const response = await fetch(
    `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${accessToken}`,
  );
  if (!response.ok) throw new Error('Facebook access token không hợp lệ');
  const data = await response.json();
  return {
    provider: 'facebook',
    providerId: data.id,
    name: data.name,
    email: data.email,
    avatar: data.picture?.data?.url,
    emailVerified: Boolean(data.email),
  };
};

const oauthLogin = async (req, res) => {
  try {
    const { provider, credential, accessToken } = req.body;
    let profile;

    if (provider === 'google') {
      if (!credential && process.env.NODE_ENV === 'development') {
        profile = req.body.profile;
      } else {
        profile = await getGoogleProfile(credential);
      }
    } else if (provider === 'facebook') {
      if (!accessToken && process.env.NODE_ENV === 'development') {
        profile = req.body.profile;
      } else {
        profile = await getFacebookProfile(accessToken);
      }
    } else {
      return res.status(400).json({ message: 'Provider không được hỗ trợ' });
    }

    if (!profile || !profile.email) {
      return res.status(400).json({ message: 'Không tìm thấy thông tin email từ tài khoản mạng xã hội' });
    }

    const normalizedEmail = profile.email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      user = await User.create({
        name: profile.name || normalizedEmail.split('@')[0],
        email: normalizedEmail,
        avatar: profile.avatar,
        provider: profile.provider,
        providerId: profile.providerId,
        emailVerified: profile.emailVerified,
      });
      sendWelcomeEmail(user).catch((error) => console.error('Welcome email error:', error.message));
    } else {
      user.provider = user.provider || profile.provider;
      user.providerId = user.providerId || profile.providerId;
      user.avatar = user.avatar || profile.avatar;
      user.emailVerified = user.emailVerified || profile.emailVerified;
      user.lastLoginAt = new Date();
      await user.save();
    }

    return res.json(issueSession(user));
  } catch (error) {
    return res.status(401).json({ message: error.message || 'Không thể đăng nhập mạng xã hội' });
  }
};

module.exports = {
  changePassword,
  forgotPassword,
  getMe,
  login,
  oauthLogin,
  register,
  resetPassword,
  updateMe,
};
