import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, ShoppingBag, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import {
  categoryOptions,
  formatCurrency,
  getProductId,
  mergeProductLists,
  productCatalog,
  styleOptions,
} from '../../data/products';
import { addToCart, readWishlist, toggleWishlist } from '../../utils/shopStorage';
import ProductCard from '../UI/ProductCard';
import styles from './ProductGallery.module.css';

const sortOptions = [
  { label: 'Nổi bật', value: 'featured' },
  { label: 'Giá tăng dần', value: 'price-asc' },
  { label: 'Giá giảm dần', value: 'price-desc' },
  { label: 'Đánh giá cao', value: 'rating' },
];

const ProductGallery = () => {
  const [products, setProducts] = useState(productCatalog);
  const [category, setCategory] = useState('Tất cả');
  const [styleFilter, setStyleFilter] = useState('Tất cả phong cách');
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState(130000000);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState(new Set());
  const [compareProducts, setCompareProducts] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [quoteProduct, setQuoteProduct] = useState(null);
  const [quoteSent, setQuoteSent] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await axios.get('http://localhost:5001/api/products', { timeout: 1500 });
        setProducts(mergeProductLists(data, productCatalog));
      } catch (error) {
        console.info('Using local product catalog because API is unavailable.', error?.message);
        setProducts(productCatalog);
      } finally {
        setFavorites(new Set(readWishlist()));
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const result = products.filter((product) => {
      const matchCategory = category === 'Tất cả' || product.category === category;
      const matchStyle = styleFilter === 'Tất cả phong cách' || product.style === styleFilter;
      const matchPrice = Number(product.price || 0) <= maxPrice;
      const matchQuery =
        !normalizedQuery ||
        [product.name, product.category, product.room, product.style, product.material, ...product.tags]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);

      return matchCategory && matchStyle && matchPrice && matchQuery;
    });

    return [...result].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.isLimited) - Number(a.isLimited) || b.numReviews - a.numReviews;
    });
  }, [category, maxPrice, products, query, sortBy, styleFilter]);

  const toggleFavorite = (productId) => {
    setFavorites(new Set(toggleWishlist(productId)));
  };

  const toggleCompare = (product) => {
    const productId = getProductId(product);
    setCompareProducts((current) => {
      if (current.some((item) => getProductId(item) === productId)) {
        return current.filter((item) => getProductId(item) !== productId);
      }

      return [...current.slice(-2), product];
    });
  };

  const resetFilters = () => {
    setCategory('Tất cả');
    setStyleFilter('Tất cả phong cách');
    setSortBy('featured');
    setQuery('');
    setMaxPrice(130000000);
  };

  const openQuote = (product) => {
    setQuoteSent(false);
    setQuoteProduct(product);
  };

  const handleQuoteSubmit = (event) => {
    event.preventDefault();
    setQuoteSent(true);
  };

  return (
    <section className={styles.gallerySection} id="collection">
      <div className={styles.container}>
        <div className={styles.header}>
          <motion.span initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} className={styles.subtitle}>
            Bộ sưu tập tinh hoa
          </motion.span>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={styles.title}
          >
            Nội thất cao cấp cho mọi không gian
          </motion.h2>
          <p>
            Catalog mở rộng với sofa, bàn ăn, tủ kệ, phòng ngủ, văn phòng, decor và các dòng may đo theo
            phong cách sống của gia chủ.
          </p>
        </div>

        <div className={styles.filterPanel}>
          <label className={styles.searchControl}>
            <Search size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm sofa, tủ áo, bàn ăn, marble..."
            />
          </label>

          <div className={styles.selectGroup}>
            <label>
              Danh mục
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                {categoryOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Phong cách
              <select value={styleFilter} onChange={(event) => setStyleFilter(event.target.value)}>
                {styleOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sắp xếp
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.rangeRow}>
            <span>
              <SlidersHorizontal size={18} />
              Ngân sách tối đa: <strong>{formatCurrency(maxPrice)}</strong>
            </span>
            <input
              type="range"
              min="10000000"
              max="130000000"
              step="5000000"
              value={maxPrice}
              onChange={(event) => setMaxPrice(Number(event.target.value))}
            />
          </div>

          <div className={styles.filterFooter}>
            <span>{filteredProducts.length} sản phẩm phù hợp</span>
            <button type="button" onClick={resetFilters}>
              Xóa bộ lọc
            </button>
          </div>
        </div>

        {compareProducts.length > 0 && (
          <div className={styles.compareBar}>
            <div>
              <strong>Đang so sánh {compareProducts.length}/3 mẫu</strong>
              <span>{compareProducts.map((item) => item.name).join(' / ')}</span>
            </div>
            <div className={styles.compareActions}>
              {compareProducts.length >= 2 && (
                <button type="button" onClick={() => setCompareOpen(true)}>
                  Mở bảng so sánh
                </button>
              )}
              <button type="button" onClick={() => setCompareProducts([])}>
                <X size={17} />
                Xóa
              </button>
            </div>
          </div>
        )}

        <motion.div layout className={styles.grid}>
          <AnimatePresence>
            {loading
              ? Array.from({ length: 6 }, (_, index) => <div key={index} className={styles.skeleton} />)
              : filteredProducts.map((product) => {
                  const productId = getProductId(product);
                  return (
                    <ProductCard
                      key={productId}
                      product={product}
                      isFavorite={favorites.has(productId)}
                      isCompared={compareProducts.some((item) => getProductId(item) === productId)}
                      onAddToCart={(item) => addToCart(item)}
                      onQuickQuote={openQuote}
                      onToggleCompare={toggleCompare}
                      onToggleFavorite={toggleFavorite}
                    />
                  );
                })}
          </AnimatePresence>
        </motion.div>

        {!loading && filteredProducts.length === 0 && (
          <div className={styles.emptyState}>
            <Sparkles size={28} />
            <h3>Chưa có mẫu đúng bộ lọc</h3>
            <p>Đình Thanh nhận thiết kế và sản xuất theo kích thước, vật liệu, ngân sách riêng.</p>
            <button type="button" onClick={resetFilters}>
              Xem lại toàn bộ catalog
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {compareOpen && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className={styles.compareModal}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
            >
              <button
                type="button"
                className={styles.closeModal}
                aria-label="Đóng bảng so sánh"
                onClick={() => setCompareOpen(false)}
              >
                <X size={20} />
              </button>
              <span className={styles.modalKicker}>Bảng so sánh</span>
              <h3>Chọn mẫu phù hợp không gian</h3>
              <div className={styles.compareTable} style={{ '--compare-count': compareProducts.length }}>
                <div className={styles.compareHead}>
                  <span>Tiêu chí</span>
                  {compareProducts.map((item) => (
                    <strong key={getProductId(item)}>{item.name}</strong>
                  ))}
                </div>
                {[
                  ['Giá', (item) => formatCurrency(item.price)],
                  ['Danh mục', (item) => item.category],
                  ['Phong cách', (item) => item.style],
                  ['Vật liệu', (item) => item.material],
                  ['Kích thước', (item) => item.dimensions],
                  ['Bảo hành', (item) => item.warranty],
                ].map(([label, render]) => (
                  <div className={styles.compareRow} key={label}>
                    <span>{label}</span>
                    {compareProducts.map((item) => (
                      <p key={`${getProductId(item)}-${label}`}>{render(item)}</p>
                    ))}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quoteProduct && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.form
              className={styles.quoteModal}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.98 }}
              onSubmit={handleQuoteSubmit}
            >
              <button
                type="button"
                className={styles.closeModal}
                aria-label="Đóng báo giá"
                onClick={() => setQuoteProduct(null)}
              >
                <X size={20} />
              </button>
              <span className={styles.modalKicker}>Báo giá nhanh</span>
              <h3>{quoteProduct.name}</h3>
              <p>{quoteProduct.material}</p>

              {quoteSent ? (
                <div className={styles.sentState}>
                  <Check size={24} />
                  <strong>Đã ghi nhận yêu cầu.</strong>
                  <span>Thông tin được giữ trong phiên làm việc này để đội tư vấn tiếp tục xử lý.</span>
                </div>
              ) : (
                <>
                  <div className={styles.formGrid}>
                    <input placeholder="Họ tên" required />
                    <input placeholder="Số điện thoại" required />
                    <select defaultValue="">
                      <option value="" disabled>
                        Không gian cần làm
                      </option>
                      <option>Phòng khách</option>
                      <option>Phòng ngủ</option>
                      <option>Bếp & ăn</option>
                      <option>Văn phòng</option>
                      <option>Trọn gói căn hộ/villa</option>
                    </select>
                    <input placeholder="Ngân sách dự kiến" />
                  </div>
                  <textarea placeholder="Kích thước, chất liệu, màu sắc hoặc yêu cầu riêng" rows="4" />
                  <button type="submit" className={styles.submitQuote}>
                    <ShoppingBag size={18} />
                    Nhận tư vấn báo giá
                  </button>
                </>
              )}
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default ProductGallery;
