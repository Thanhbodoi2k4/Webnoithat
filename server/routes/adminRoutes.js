const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminMiddleware');
const {
  getDashboardStats,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  getOrders,
  updateOrderStatus,
  getUsers,
  updateUserRole,
} = require('../controllers/adminController');

// Dashboard
router.get('/dashboard', adminProtect, getDashboardStats);

// Products
router.get('/products', adminProtect, getAdminProducts);
router.post('/products', adminProtect, createProduct);
router.put('/products/:id', adminProtect, updateProduct);
router.delete('/products/:id', adminProtect, deleteProduct);

// Orders
router.get('/orders', adminProtect, getOrders);
router.put('/orders/:id', adminProtect, updateOrderStatus);

// Users
router.get('/users', adminProtect, getUsers);
router.put('/users/:id', adminProtect, updateUserRole);

module.exports = router;
