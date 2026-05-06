const User = require('../models/userModel');
const { verifyToken } = require('../utils/token');

const adminProtect = async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const payload = verifyToken(token);

  if (!payload?.id) {
    return res.status(401).json({ message: 'Bạn cần đăng nhập để tiếp tục' });
  }

  const user = await User.findById(payload.id).select('-passwordHash -resetPasswordTokenHash');
  if (!user) {
    return res.status(401).json({ message: 'Tài khoản không còn tồn tại' });
  }

  if (user.role !== 'admin') {
    return res.status(403).json({ message: 'Bạn không có quyền truy cập trang này' });
  }

  req.user = user;
  return next();
};

module.exports = {
  adminProtect,
};
