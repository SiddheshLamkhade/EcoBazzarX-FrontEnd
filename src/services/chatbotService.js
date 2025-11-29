const DEFAULT_BASE_URL = import.meta.env.VITE_AI_SERVICE_URL?.replace(/\/$/, '') || 'http://localhost:5000';

class ChatbotService {
  constructor() {
    this.API_BASE = DEFAULT_BASE_URL;
  }

  async chat(message, userId = 'web-client') {
    const payload = { message, user_id: userId };
    const data = await this.#request('/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return data?.response || 'Sorry, I did not understand that.';
  }

  async recommend(productName) {
    if (!productName) {
      return [];
    }
    const params = new URLSearchParams({ product_name: productName });
    const data = await this.#request(`/recommend?${params.toString()}`);
    return data?.recommendations || [];
  }

  async health() {
    return this.#request('/health');
  }

  async #request(path, options = {}) {
    const headers = options.headers ? { ...options.headers } : {};
    if (options.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    const resp = await fetch(`${this.API_BASE}${path}`, {
      ...options,
      headers,
    });

    let payload = null;
    try {
      payload = await resp.json();
    } catch (error) {
      payload = null;
    }

    if (!resp.ok) {
      const message = payload?.response || payload?.message || resp.statusText || 'Chatbot request failed';
      throw new Error(message);
    }

    return payload;
  }
}

export const chatbotService = new ChatbotService();
