const express = require('express');
const {
  changePassword,
  forgotPassword,
  getMe,
  login,
  oauthLogin,
  register,
  resetPassword,
  updateMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/oauth', oauthLogin);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.put('/password', protect, changePassword);

module.exports = router;
