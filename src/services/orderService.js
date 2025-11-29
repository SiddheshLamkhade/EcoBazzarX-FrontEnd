import { apiFetch } from './apiClient';

class OrderService {
  constructor() {
    this.API_BASE = '/api/checkout';
  }

  async getMyOrders() {
    return apiFetch(`${this.API_BASE}/my-orders`);
  }

  async checkout() {
    return apiFetch(`${this.API_BASE}/add-checkout`, {
      method: 'POST',
    });
  }
}

export const orderService = new OrderService();
