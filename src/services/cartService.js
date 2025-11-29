import { apiFetch } from './apiClient';

class CartService {
  constructor() {
    this.API_BASE = '/api/cart';
  }

  async getCart() {
    try {
      return await apiFetch(`${this.API_BASE}/view`);
    } catch (error) {
      if (error.status === 400 || error.status === 404) {
        return { items: [], totalPrice: 0, totalCarbon: 0 };
      }
      throw error;
    }
  }

  addItem(productId, quantity) {
    return apiFetch(`${this.API_BASE}/add/${productId}/${quantity}`, {
      method: 'POST',
    });
  }

  removeItem(productId) {
    return apiFetch(`${this.API_BASE}/remove/${productId}`, {
      method: 'DELETE',
    });
  }

  clear() {
    return apiFetch(`${this.API_BASE}/clear`, {
      method: 'DELETE',
    });
  }

  updateQuantity(productId, quantity) {
    return apiFetch(`${this.API_BASE}/update/${productId}/${quantity}`, {
      method: 'PUT',
    });
  }
}

export const cartService = new CartService();
