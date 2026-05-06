const CART_KEY = 'dt-cart';
const WISHLIST_KEY = 'dt-wishlist';

const canUseStorage = () => typeof window !== 'undefined' && window.localStorage;

const readJson = (key, fallback) => {
  if (!canUseStorage()) return fallback;

  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value, eventName) => {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(eventName, { detail: value }));
};

export const readCart = () => readJson(CART_KEY, []);

export const readWishlist = () => readJson(WISHLIST_KEY, []);

export const getCartCount = () =>
  readCart().reduce((total, item) => total + Number(item.quantity || 1), 0);

export const addToCart = (product, quantity = 1, options = {}) => {
  const id = product?._id || product?.id || product?.slug;
  if (!id) return [];

  const cart = readCart();
  const existingIndex = cart.findIndex((item) => item.id === id);

  if (existingIndex >= 0) {
    cart[existingIndex] = {
      ...cart[existingIndex],
      quantity: Number(cart[existingIndex].quantity || 1) + Number(quantity || 1),
      options: { ...cart[existingIndex].options, ...options },
    };
  } else {
    cart.push({
      id,
      name: product.name,
      price: product.price,
      image: product.images?.[0],
      quantity: Number(quantity || 1),
      options,
    });
  }

  writeJson(CART_KEY, cart, 'dt-cart-change');
  return cart;
};

export const removeFromCart = (productId) => {
  const nextCart = readCart().filter((item) => item.id !== productId);
  writeJson(CART_KEY, nextCart, 'dt-cart-change');
  return nextCart;
};

export const clearCart = () => {
  writeJson(CART_KEY, [], 'dt-cart-change');
  return [];
};

export const toggleWishlist = (productId) => {
  if (!productId) return [];

  const wishlist = readWishlist();
  const nextWishlist = wishlist.includes(productId)
    ? wishlist.filter((id) => id !== productId)
    : [...wishlist, productId];

  writeJson(WISHLIST_KEY, nextWishlist, 'dt-wishlist-change');
  return nextWishlist;
};

export const isWishlisted = (productId) => readWishlist().includes(productId);
