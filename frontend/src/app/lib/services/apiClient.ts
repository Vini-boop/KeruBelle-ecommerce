const API_BASE_URL = 'http://localhost:3000/api';

class APIClient {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseUrl}${endpoint}`;

    // Auto-attach auth token from localStorage
    const token = localStorage.getItem('token');
    const authHeaders: Record<string, string> = {};
    if (token) {
      authHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders,
        ...(options.headers as Record<string, string> || {}),
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Products
  async getProducts(filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/products?${queryParams}`);
  }

  async getProductById(id: string) {
    return this.request(`/products/${id}`);
  }

  async createProduct(productData: any) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id: string, productData: any) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id: string) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Products - Stats
  async getBestSellers() {
    return this.request('/products/stats/best-sellers');
  }

  async getNewArrivals() {
    return this.request('/products/stats/new-arrivals');
  }

  async getFeaturedProducts() {
    return this.request('/products/stats/featured');
  }

  async getLimitedEdition() {
    return this.request('/products/stats/limited-edition');
  }

  async getLowStockProducts() {
    return this.request('/products/stats/low-stock');
  }

  // Orders
  async getOrders(filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/orders?${queryParams}`);
  }

  async getOrderById(id: string) {
    return this.request(`/orders/${id}`);
  }

  async createOrder(orderData: any) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(id: string, status: string) {
    return this.request(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async updatePaymentStatus(id: string, paymentStatus: string, transactionCode: string) {
    return this.request(`/orders/${id}/payment-status`, {
      method: 'PUT',
      body: JSON.stringify({ paymentStatus, transactionCode }),
    });
  }

  // Customers
  async getCustomers() {
    return this.request('/customers');
  }

  async getCustomerById(id: string) {
    return this.request(`/customers/${id}`);
  }

  async getCustomerByEmail(email: string) {
    return this.request(`/customers/email/${email}`);
  }

  async createCustomer(customerData: any) {
    return this.request('/customers', {
      method: 'POST',
      body: JSON.stringify(customerData),
    });
  }

  async updateCustomer(id: string, customerData: any) {
    return this.request(`/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(customerData),
    });
  }

  async deleteCustomer(id: string) {
    return this.request(`/customers/${id}`, {
      method: 'DELETE',
    });
  }

  // Payments
  async getPayments(filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/payments?${queryParams}`);
  }

  async getPaymentById(id: string) {
    return this.request(`/payments/${id}`);
  }

  async createPayment(paymentData: any) {
    return this.request('/payments', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  }

  async updatePaymentStatusForPayment(id: string, status: string) {
    return this.request(`/payments/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Expenses
  async getExpenses(filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/expenses?${queryParams}`);
  }

  async getExpenseById(id) {
    return this.request(`/expenses/${id}`);
  }

  async createExpense(expenseData) {
    return this.request('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  }

  async updateExpense(id, expenseData) {
    return this.request(`/expenses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(expenseData),
    });
  }

  async deleteExpense(id) {
    return this.request(`/expenses/${id}`, {
      method: 'DELETE',
    });
  }

  // Promotions
  async getPromotions(filters = {}) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/promotions?${queryParams}`);
  }

  async getPromotionById(id) {
    return this.request(`/promotions/${id}`);
  }

  async getPromotionByCode(code) {
    return this.request(`/promotions/code/${code}`);
  }

  async createPromotion(promoData) {
    return this.request('/promotions', {
      method: 'POST',
      body: JSON.stringify(promoData),
    });
  }

  async updatePromotion(id, promoData) {
    return this.request(`/promotions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(promoData),
    });
  }

  async deletePromotion(id) {
    return this.request(`/promotions/${id}`, {
      method: 'DELETE',
    });
  }

  async togglePromotion(id) {
    return this.request(`/promotions/${id}/toggle`, {
      method: 'PUT',
    });
  }

  // Inventory
  async getInventory() {
    return this.request('/inventory');
  }

  async getInventoryByProduct(productId) {
    return this.request(`/inventory/${productId}`);
  }

  async restockProduct(productId, quantity) {
    return this.request(`/inventory/${productId}/restock`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    });
  }

  async getLowStockItems() {
    return this.request('/inventory/stats/low-stock');
  }

  async getInventorySummary() {
    return this.request('/inventory/stats/summary');
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }
}

// Create singleton instance
const apiClient = new APIClient();

export default apiClient;