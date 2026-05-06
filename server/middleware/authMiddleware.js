const User = require('../models/userModel');
const { verifyToken } = require('../utils/token');

const protect = async (req, res, next) => {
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

  req.user = user;
  return next();
};

module.exports = {
  protect,
};
