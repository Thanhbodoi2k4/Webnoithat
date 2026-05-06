import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '../../context/useAuth';
import { formatCurrency, getProductId, productCatalog } from '../../data/products';
import { clearCart, getCartCount, readCart, readWishlist, removeFromCart } from '../../utils/shopStorage';
import styles from './Navbar.module.css';

const navItems = [
  { label: 'Trang chủ', href: '/#home' },
  { label: 'Bộ sưu tập', href: '/#collection' },
  { label: 'Studio', href: '/#services' },
  { label: 'Quy trình', href: '/#process' },
  { label: 'Liên hệ', href: '/#contact' },
];

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, openAuthModal, user } = useAuth();
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 50);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [cartItems, setCartItems] = useState(() => readCart());
  const [cartCount, setCartCount] = useState(() => getCartCount());
  const [wishlistCount, setWishlistCount] = useState(() => readWishlist().length);

  const refreshShopState = useCallback(() => {
    setCartItems(readCart());
    setCartCount(getCartCount());
    setWishlistCount(readWishlist().length);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('storage', refreshShopState);
    window.addEventListener('dt-cart-change', refreshShopState);
    window.addEventListener('dt-wishlist-change', refreshShopState);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('storage', refreshShopState);
      window.removeEventListener('dt-cart-change', refreshShopState);
      window.removeEventListener('dt-wishlist-change', refreshShopState);
    };
  }, [refreshShopState]);

  const searchResults = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return productCatalog.slice(0, 6);

    return productCatalog
      .filter((product) =>
        [product.name, product.category, product.room, product.style, product.material, ...product.tags]
          .join(' ')
          .toLowerCase()
          .includes(value),
      )
      .slice(0, 8);
  }, [query]);

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );

  const closeOverlays = () => {
    setSearchOpen(false);
    setCartOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <nav className={`${styles.nav} ${isScrolled ? styles.scrolled : ''}`}>
      <div className={styles.container}>
        <Link className={styles.logo} to="/" onClick={closeOverlays}>
          <span className={styles.logoMark}>DT</span>
          <span>
            <span className={styles.logoText}>ĐÌNH THANH</span>
            <span className={styles.logoSub}>LUXURY INTERIOR</span>
          </span>
        </Link>

        <ul className={styles.navLinks}>
          {navItems.map((item) => (
            <li key={item.href}>
              <a href={item.href}>{item.label}</a>
            </li>
          ))}
        </ul>

        <div className={styles.actions}>
          <button
            className={styles.iconBtn}
            type="button"
            aria-label="Mở tìm kiếm"
            title="Tìm kiếm"
            onClick={() => {
              setSearchOpen(true);
              setCartOpen(false);
            }}
          >
            <Search size={20} />
          </button>
          <button
            className={styles.iconBtn}
            type="button"
            aria-label="Sản phẩm yêu thích"
            title="Yêu thích"
            onClick={() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <Heart size={20} />
            {wishlistCount > 0 && <span className={styles.dotCount}>{wishlistCount}</span>}
          </button>
          <button
            className={styles.iconBtn}
            type="button"
            aria-label={isAuthenticated ? 'Thông tin tài khoản' : 'Đăng nhập'}
            title={isAuthenticated ? 'Tài khoản' : 'Đăng nhập'}
            onClick={() => {
              if (isAuthenticated) {
                navigate('/account');
              } else {
                openAuthModal('login');
              }
            }}
          >
            {user?.avatar ? <img className={styles.avatarMini} src={user.avatar} alt={user.name} /> : <UserRound size={20} />}
          </button>
          <button
            className={styles.cartBtn}
            type="button"
            aria-label="Mở giỏ hàng"
            title="Giỏ hàng"
            onClick={() => {
              setCartOpen(true);
              setSearchOpen(false);
            }}
          >
            <ShoppingBag size={20} />
            <span className={styles.cartCount}>{cartCount}</span>
          </button>
          <button
            className={styles.menuBtn}
            type="button"
            aria-label="Mở menu"
            title="Menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={styles.mobileMenu}
          >
            <ul className={styles.mobileLinks}>
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} onClick={() => setMobileMenuOpen(false)}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className={styles.overlayPanel}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
          >
            <div className={styles.panelHeader}>
              <div>
                <span>Tìm nhanh nội thất</span>
                <strong>{searchResults.length} gợi ý phù hợp</strong>
              </div>
              <button type="button" aria-label="Đóng tìm kiếm" onClick={() => setSearchOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <label className={styles.searchBox}>
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Sofa, bàn ăn, phòng ngủ, marble..."
                autoFocus
              />
            </label>
            <div className={styles.resultList}>
              {searchResults.map((product) => (
                <Link
                  key={getProductId(product)}
                  to={`/product/${getProductId(product)}`}
                  className={styles.resultItem}
                  onClick={closeOverlays}
                >
                  <img src={product.images[0]} alt={product.name} />
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.category} / {formatCurrency(product.price)}</small>
                  </span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            className={styles.overlayPanel}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
          >
            <div className={styles.panelHeader}>
              <div>
                <span>Giỏ hàng dự kiến</span>
                <strong>{formatCurrency(cartTotal)}</strong>
              </div>
              <button type="button" aria-label="Đóng giỏ hàng" onClick={() => setCartOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className={styles.cartList}>
              {cartItems.length === 0 ? (
                <p className={styles.emptyCart}>Chưa có sản phẩm trong giỏ.</p>
              ) : (
                cartItems.map((item) => (
                  <div className={styles.cartItem} key={item.id}>
                    <img src={item.image} alt={item.name} />
                    <span>
                      <strong>{item.name}</strong>
                      <small>
                        {item.quantity} x {formatCurrency(item.price)}
                      </small>
                    </span>
                    <button type="button" onClick={() => removeFromCart(item.id)} aria-label="Xóa khỏi giỏ">
                      <X size={16} />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className={styles.cartActions}>
              <button
                type="button"
                onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Gửi yêu cầu báo giá
              </button>
              {cartItems.length > 0 && (
                <button type="button" onClick={clearCart}>
                  Xóa giỏ
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
