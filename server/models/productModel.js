const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Tên sản phẩm là bắt buộc'],
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Mô tả sản phẩm là bắt buộc']
  },
  price: {
    type: Number,
    required: [true, 'Giá sản phẩm là bắt buộc']
  },
  category: {
    type: String,
    required: [true, 'Danh mục là bắt buộc']
  },
  material: {
    type: String,
    required: [true, 'Chất liệu là bắt buộc']
  },
  images: [String],
  isLimited: {
    type: Boolean,
    default: false
  },
  countInStock: {
    type: Number,
    required: true,
    default: 0
  },
  rating: {
    type: Number,
    default: 0
  },
  numReviews: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
