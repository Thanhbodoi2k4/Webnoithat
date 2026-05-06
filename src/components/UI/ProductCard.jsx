import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Ruler, Scale, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { formatCurrency, getProductId } from '../../data/products';
import styles from './ProductCard.module.css';

const ProductCard = ({
  product,
  isFavorite = false,
  isCompared = false,
  onAddToCart,
  onQuickQuote,
  onToggleCompare,
  onToggleFavorite,
}) => {
  const productId = getProductId(product);
  const image = product.images?.[0] || '/luxury_sofa_hero.png';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55 }}
      className={styles.card}
    >
      <div className={styles.imageWrapper}>
        <img src={image} alt={product.name} className={styles.image} loading="lazy" />

        <div className={styles.topActions}>
          <button
            type="button"
            className={`${styles.iconAction} ${isFavorite ? styles.activeIcon : ''}`}
            onClick={() => onToggleFavorite?.(productId)}
            aria-label="Lưu yêu thích"
            title="Yêu thích"
          >
            <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            className={`${styles.iconAction} ${isCompared ? styles.activeIcon : ''}`}
            onClick={() => onToggleCompare?.(product)}
            aria-label="So sánh sản phẩm"
            title="So sánh"
          >
            <Scale size={18} />
          </button>
        </div>

        <div className={styles.overlay}>
          <Link to={`/product/${productId}`} className={styles.viewBtn}>
            <Sparkles size={17} />
            <span>Xem chi tiết</span>
          </Link>
          <button type="button" className={styles.ghostBtn} onClick={() => onQuickQuote?.(product)}>
            Báo giá nhanh
          </button>
        </div>

        <div className={styles.badges}>
          {product.isLimited && <span>Limited</span>}
          {product.tags?.slice(0, 1).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>

      <div className={styles.info}>
        <div className={styles.metaLine}>
          <span className={styles.category}>{product.category}</span>
          <span className={styles.rating}>
            <Star size={14} fill="currentColor" />
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>
        <h3 className={styles.name}>{product.name}</h3>
        <p className={styles.desc}>{product.description}</p>

        <div className={styles.specs}>
          <span>
            <Ruler size={14} />
            {product.dimensions}
          </span>
          <span>{product.material}</span>
        </div>

        <div className={styles.palette}>
          {product.colors?.slice(0, 4).map((color) => (
            <span key={color} style={{ backgroundColor: color }} />
          ))}
        </div>

        <div className={styles.footer}>
          <div>
            <span className={styles.price}>{formatCurrency(product.price)}</span>
            <small>{product.countInStock > 0 ? `Còn ${product.countInStock} mẫu` : 'Nhận đặt hàng'}</small>
          </div>
          <button type="button" className={styles.cartBtn} onClick={() => onAddToCart?.(product)}>
            <ShoppingBag size={18} />
            <span>Thêm</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
