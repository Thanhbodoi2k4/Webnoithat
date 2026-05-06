const dotenv = require('dotenv');
const Product = require('./models/productModel');
const User = require('./models/userModel');
const connectDB = require('./config/db');
const { hashPassword } = require('./utils/password');

dotenv.config();
connectDB();

const products = [
  {
    name: 'Ghế Armchair Velvet Emerald',
    slug: 'ghe-armchair-velvet-emerald',
    description: 'Chiếc ghế Armchair bọc nhung xanh lục bảo cao cấp, chân mạ vàng 24k. Một kiệt tác mang phong cách hoàng gia cho phòng khách của bạn.',
    price: 15500000,
    category: 'Phòng khách',
    material: 'Nhung cao cấp, Vàng 24k',
    images: ['/chair.png'],
    isLimited: true,
    countInStock: 5,
    rating: 5,
    numReviews: 12
  },
  {
    name: 'Bàn Trà Marble Noir',
    slug: 'ban-tra-marble-noir',
    description: 'Bàn trà đá Marble đen nguyên khối với vân mây vàng tự nhiên. Thiết kế tối giản nhưng toát lên vẻ sang trọng quyền quý.',
    price: 22000000,
    category: 'Phòng khách',
    material: 'Đá Marble, Đồng thau',
    images: ['/table.png'],
    isLimited: false,
    countInStock: 10,
    rating: 4.8,
    numReviews: 8
  },
  {
    name: 'Giường Sồi Nordic Zen',
    slug: 'giuong-soi-nordic-zen',
    description: 'Giường ngủ làm từ gỗ sồi tự nhiên nhập khẩu từ Bắc Âu. Phong cách Zen tối giản giúp mang lại giấc ngủ bình yên và thư thái.',
    price: 45000000,
    category: 'Phòng ngủ',
    material: 'Gỗ sồi, Vải Linen',
    images: ['/bed.png'],
    isLimited: true,
    countInStock: 3,
    rating: 5,
    numReviews: 5
  },
  {
    name: 'Bàn Làm Việc Ebony Executive',
    slug: 'ban-lam-viec-ebony-executive',
    description: 'Bàn làm việc gỗ Mun đen bóng với các chi tiết da thật. Sự lựa chọn hoàn hảo cho những nhà lãnh đạo yêu thích sự đẳng cấp.',
    price: 32000000,
    category: 'Phòng làm việc',
    material: 'Gỗ Mun, Da thật',
    images: ['/table.png'],
    isLimited: false,
    countInStock: 7,
    rating: 4.9,
    numReviews: 10
  }
];

const importData = async () => {
  try {
    await Product.deleteMany();
    await User.deleteMany();
    
    // Tạo admin user
    const adminPasswordHash = await hashPassword('admin123');
    await User.create({
      name: 'Admin Đình Thanh',
      email: 'admin@dinhhanh.local',
      passwordHash: adminPasswordHash,
      role: 'admin',
      provider: 'local',
      emailVerified: true,
    });

    await Product.insertMany(products);
    console.log('✓ Admin user (admin@dinhhanh.local / admin123) and products imported successfully!');
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

importData();
