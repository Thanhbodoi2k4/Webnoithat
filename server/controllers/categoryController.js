const Category = require('../models/categoryModel');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi lấy danh sách danh mục' });
  }
};

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = async (req, res) => {
  try {
    const { name, slug, description } = req.body;

    if (!name || !slug) {
      return res.status(400).json({ message: 'Vui lòng nhập tên và slug danh mục' });
    }

    const categoryExists = await Category.findOne({ slug });
    if (categoryExists) {
      return res.status(400).json({ message: 'Danh mục này đã tồn tại' });
    }

    const category = await Category.create({
      name,
      slug,
      description
    });

    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi tạo danh mục' });
  }
};

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res) => {
  try {
    const { name, slug, description } = req.body;
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    if (slug && slug !== category.slug) {
      const existsSlug = await Category.findOne({ slug });
      if (existsSlug) {
        return res.status(400).json({ message: 'Slug này đã tồn tại' });
      }
    }

    category.name = name || category.name;
    category.slug = slug || category.slug;
    if (description !== undefined) category.description = description;

    const updatedCategory = await category.save();
    res.json(updatedCategory);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi cập nhật danh mục' });
  }
};

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    res.json({ message: 'Đã xóa danh mục' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Lỗi khi xóa danh mục' });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
};
