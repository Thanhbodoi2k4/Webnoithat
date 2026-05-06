const Product = require('../models/productModel');
const Order = require('../models/orderModel');
const User = require('../models/userModel');

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  try {
    // Thống kê đơn hàng
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'Chờ xác nhận' });
    const completedOrders = await Order.countDocuments({ status: 'Đã giao' });

    // Thống kê doanh thu
    const revenueResult = await Order.aggregate([
      { $match: { status: 'Đã giao', paymentStatus: 'Đã thanh toán' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // Doanh thu theo tháng
    const monthlyRevenue = await Order.aggregate([
      {
        $match: {
          status: 'Đã giao',
          paymentStatus: 'Đã thanh toán',
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 12)) },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Thống kê sản phẩm
    const totalProducts = await Product.countDocuments();
    const lowStockProducts = await Product.countDocuments({ countInStock: { $lt: 5 } });

    // Thống kê khách hàng
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const newCustomersThisMonth = await User.countDocuments({
      role: 'customer',
      createdAt: { $gte: new Date(new Date().setDate(1)) },
    });

    // Top sản phẩm bán chạy
    const topProducts = await Order.aggregate([
      { $match: { status: 'Đã giao' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          productName: { $first: '$items.productName' },
          totalSold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.quantity', '$items.price'] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]);

    res.json({
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue,
      monthlyRevenue,
      totalProducts,
      lowStockProducts,
      totalCustomers,
      newCustomersThisMonth,
      topProducts,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi lấy thống kê' });
  }
};

// @desc    Create product
// @route   POST /api/admin/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const { name, slug, description, price, category, material, countInStock, images, isLimited } = req.body;

    if (!name || !slug || !description || !price || !category || !material) {
      return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin sản phẩm' });
    }

    const existsSlug = await Product.findOne({ slug });
    if (existsSlug) {
      return res.status(409).json({ message: 'Slug này đã tồn tại' });
    }

    const product = await Product.create({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim(),
      price: parseFloat(price),
      category,
      material: material.trim(),
      countInStock: parseInt(countInStock) || 0,
      images: images || [],
      isLimited: isLimited || false,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi tạo sản phẩm' });
  }
};

// @desc    Update product
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug, description, price, category, material, countInStock, images, isLimited } = req.body;

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    if (slug && slug !== product.slug) {
      const existsSlug = await Product.findOne({ slug });
      if (existsSlug) {
        return res.status(409).json({ message: 'Slug này đã tồn tại' });
      }
      product.slug = slug.trim().toLowerCase();
    }

    if (name) product.name = name.trim();
    if (description) product.description = description.trim();
    if (price !== undefined) product.price = parseFloat(price);
    if (category) product.category = category;
    if (material) product.material = material.trim();
    if (countInStock !== undefined) product.countInStock = parseInt(countInStock);
    if (images) product.images = images;
    if (isLimited !== undefined) product.isLimited = isLimited;

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi cập nhật sản phẩm' });
  }
};

// @desc    Delete product
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    res.json({ message: 'Xóa sản phẩm thành công', product });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi xóa sản phẩm' });
  }
};

// @desc    Get all products (with pagination)
// @route   GET /api/admin/products
// @access  Private/Admin
const getAdminProducts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Product.countDocuments();
    const products = await Product.find().skip(skip).limit(limit).sort({ createdAt: -1 });

    res.json({
      products,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi lấy danh sách sản phẩm' });
  }
};

// @desc    Get all orders
// @route   GET /api/admin/orders
// @access  Private/Admin
const getOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const status = req.query.status;

    const filter = status && status !== 'all' ? { status } : {};
    const total = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi lấy danh sách đơn hàng' });
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus, notes } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
    }

    if (status) order.status = status;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    if (notes !== undefined) order.notes = notes;

    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi cập nhật đơn hàng' });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await User.countDocuments();
    const users = await User.find()
      .select('-passwordHash -resetPasswordTokenHash')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi lấy danh sách người dùng' });
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['customer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role không hợp lệ' });
    }

    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select(
      '-passwordHash -resetPasswordTokenHash'
    );

    if (!user) {
      return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi cập nhật người dùng' });
  }
};

module.exports = {
  getDashboardStats,
  createProduct,
  updateProduct,
  deleteProduct,
  getAdminProducts,
  getOrders,
  updateOrderStatus,
  getUsers,
  updateUserRole,
};
