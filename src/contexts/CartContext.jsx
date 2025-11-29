import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], totalPrice: 0, totalCarbonFootprint: 0 });
  const [loading, setLoading] = useState(false);

  const normalizeCart = useCallback((data) => ({
    items: data?.items || [],
    totalPrice: data?.totalPrice || 0,
    totalCarbonFootprint: data?.totalCarbon || data?.totalCarbonFootprint || 0,
  }), []);

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setCart(normalizeCart(data));
    } catch (err) {
      console.error('Failed to load cart', err);
      setCart(normalizeCart(null));
    } finally {
      setLoading(false);
    }
  }, [normalizeCart]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const resolveProductId = (productOrId) => {
    if (!productOrId) return null;
    if (typeof productOrId === 'number' || typeof productOrId === 'string') {
      return productOrId;
    }
    return productOrId.productId || productOrId.id || productOrId.product?.productId || productOrId.product?.id || null;
  };

  const addToCart = async (product, quantity = 1) => {
    const productId = resolveProductId(product);
    if (!productId) {
      throw new Error('Product identifier missing');
    }
    const data = await cartService.addItem(productId, quantity);
    setCart(normalizeCart(data));
  };

  const removeFromCart = async (productOrId) => {
    const productId = resolveProductId(productOrId);
    if (!productId) {
      throw new Error('Product identifier missing');
    }
    const data = await cartService.removeItem(productId);
    setCart(normalizeCart(data));
  };

  const updateQuantity = async (productOrId, quantity) => {
    if (quantity <= 0) {
      return removeFromCart(productOrId);
    }
    const productId = resolveProductId(productOrId);
    if (!productId) {
      throw new Error('Product identifier missing');
    }
    const data = await cartService.updateQuantity(productId, quantity);
    setCart(normalizeCart(data));
  };

  const clearCart = async () => {
    try {
      await cartService.clear();
    } finally {
      setCart(normalizeCart(null));
    }
  };

  const totalItems = cart.items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        items: cart.items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        refreshCart: loadCart,
        loading,
        totalItems,
        totalPrice: cart.totalPrice,
        totalCarbonFootprint: cart.totalCarbonFootprint,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
