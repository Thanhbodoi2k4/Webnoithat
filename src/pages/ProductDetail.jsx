import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Heart,
  Hammer,
  Minus,
  PackageCheck,
  Palette,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import {
  formatCurrency,
  getProductById,
  getProductId,
  getRelatedProducts,
  normalizeProduct,
} from '../data/products';
import { addToCart, isWishlisted, toggleWishlist } from '../utils/shopStorage';
import ProductCard from '../components/UI/ProductCard';
import styles from './ProductDetail.module.css';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [favorite, setFavorite] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      window.scrollTo(0, 0);
      setLoading(true);
      setAdded(false);

      const localProduct = getProductById(id);
      if (localProduct) {
        const normalized = normalizeProduct(localProduct);
        setProduct(normalized);
        setSelectedImage(normalized.images[0]);
        setSelectedColor(normalized.colors?.[0] || '');
        setFavorite(isWishlisted(getProductId(normalized)));
        setLoading(false);
        return;
      }

      try {
        const { data } = await axios.get(`http://localhost:5001/api/products/${id}`);
        const normalized = normalizeProduct(data);
        setProduct(normalized);
        setSelectedImage(normalized.images[0]);
        setSelectedColor(normalized.colors?.[0] || '');
        setFavorite(isWishlisted(getProductId(normalized)));
      } catch (error) {
        console.error('Error fetching product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const relatedProducts = useMemo(() => getRelatedProducts(product, 4), [product]);

  const specs = [
    ['Phong cách', product?.style],
    ['Không gian', product?.room],
    ['Kích thước', product?.dimensions],
    ['Hoàn thiện', product?.finish],
    ['Thời gian', product?.leadTime],
    ['Bảo hành', product?.warranty],
  ];

  const handleAddToCart = () => {
    addToCart(product, quantity, { color: selectedColor });
    setAdded(true);
  };

  const handleFavorite = () => {
    const next = toggleWishlist(getProductId(product));
    setFavorite(next.includes(getProductId(product)));
  };

  if (loading) return <div className={styles.loading}>Đang tải tinh hoa...</div>;
  if (!product) return <div className={styles.error}>Không tìm thấy kiệt tác này.</div>;

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link to="/" className={styles.backBtn}>
          <ArrowLeft size={20} />
          <span>Quay lại bộ sưu tập</span>
        </Link>

        <div className={styles.layout}>
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            className={styles.imageSection}
          >
            <div className={styles.mainImageWrapper}>
              <img src={selectedImage} alt={product.name} className={styles.mainImage} />
              {product.isLimited && <span className={styles.badge}>Limited Edition</span>}
            </div>
            <div className={styles.thumbs}>
              {product.images.map((image) => (
                <button
                  key={image}
                  type="button"
                  className={selectedImage === image ? styles.activeThumb : ''}
                  onClick={() => setSelectedImage(image)}
                  aria-label={`Xem ảnh ${product.name}`}
                >
                  <img src={image} alt="" />
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            className={styles.infoSection}
          >
            <div className={styles.metaTop}>
              <span className={styles.category}>{product.category}</span>
              <span className={styles.rating}>
                <Star size={16} fill="currentColor" />
                {Number(product.rating).toFixed(1)} / {product.numReviews} đánh giá
              </span>
            </div>
            <h1 className={styles.title}>{product.name}</h1>
            <p className={styles.material}>{product.material}</p>
            <p className={styles.price}>{formatCurrency(product.price)}</p>

            <div className={styles.description}>
              <h3>Mô tả kiệt tác</h3>
              <p>{product.description}</p>
            </div>

            <div className={styles.optionBlock}>
              <div className={styles.optionTitle}>
                <Palette size={18} />
                <span>Bảng màu hoàn thiện</span>
              </div>
              <div className={styles.swatches}>
                {product.colors?.map((color) => (
                  <button
                    key={color}
                    type="button"
                    className={selectedColor === color ? styles.activeSwatch : ''}
                    style={{ backgroundColor: color }}
                    onClick={() => setSelectedColor(color)}
                    aria-label={`Chọn màu ${color}`}
                  />
                ))}
              </div>
            </div>

            <div className={styles.quantityRow}>
              <span>Số lượng</span>
              <div className={styles.stepper}>
                <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                  <Minus size={16} />
                </button>
                <strong>{quantity}</strong>
                <button type="button" onClick={() => setQuantity((value) => value + 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div className={styles.specGrid}>
              {specs.map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <div className={styles.features}>
              {product.features?.map((feature) => (
                <div className={styles.featureItem} key={feature}>
                  <ShieldCheck size={19} />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <div className={styles.actions}>
              <button className={styles.addBtn} type="button" onClick={handleAddToCart}>
                <ShoppingBag size={20} />
                <span>{added ? 'Đã thêm vào giỏ' : 'Thêm vào giỏ hàng'}</span>
              </button>
              <button
                className={`${styles.favoriteBtn} ${favorite ? styles.favoriteActive : ''}`}
                type="button"
                onClick={handleFavorite}
                aria-label="Lưu sản phẩm yêu thích"
                title="Yêu thích"
              >
                <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
              </button>
            </div>
          </motion.div>
        </div>

        <section className={styles.serviceStrip}>
          <div>
            <Truck size={24} />
            <strong>Giao lắp toàn quốc</strong>
            <span>Đóng gói chống sốc, đội lắp đặt theo lịch hẹn.</span>
          </div>
          <div>
            <Hammer size={24} />
            <strong>May đo theo dự án</strong>
            <span>Điều chỉnh kích thước, màu, vật liệu và module.</span>
          </div>
          <div>
            <PackageCheck size={24} />
            <strong>Bảo hành xưởng</strong>
            <span>Bảo trì bề mặt, phụ kiện, ray và kết cấu.</span>
          </div>
          <div>
            <Ruler size={24} />
            <strong>Khảo sát tận nơi</strong>
            <span>Đo đạc hiện trạng trước khi chốt bản vẽ sản xuất.</span>
          </div>
        </section>

        {relatedProducts.length > 0 && (
          <section className={styles.relatedSection}>
            <div className={styles.relatedHeader}>
              <span>Gợi ý phối cùng</span>
              <h2>Sản phẩm liên quan</h2>
            </div>
            <div className={styles.relatedGrid}>
              {relatedProducts.map((item) => (
                <ProductCard key={getProductId(item)} product={item} onAddToCart={(value) => addToCart(value)} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
