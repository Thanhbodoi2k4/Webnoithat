const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Nhà riêng' },
    receiver: { type: String, trim: true },
    phone: { type: String, trim: true },
    line1: { type: String, trim: true },
    ward: { type: String, trim: true },
    district: { type: String, trim: true },
    city: { type: String, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false },
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên khách hàng là bắt buộc'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true },
    passwordHash: { type: String },
    avatar: { type: String },
    provider: {
      type: String,
      enum: ['local', 'google', 'facebook'],
      default: 'local',
    },
    providerId: { type: String },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    addresses: [addressSchema],
    preferences: {
      favoriteStyle: { type: String, default: 'Modern Luxury' },
      budgetRange: { type: String, default: '100 - 300 triệu' },
      roomFocus: { type: String, default: 'Phòng khách' },
      newsletter: { type: Boolean, default: true },
    },
    resetPasswordTokenHash: { type: String },
    resetPasswordExpires: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ provider: 1, providerId: 1 });

module.exports = mongoose.model('User', userSchema);
