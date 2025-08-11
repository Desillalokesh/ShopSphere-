const API_BASE_URL = 'http://localhost:8000/api/v1';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Get token from localStorage
  getToken() {
    return localStorage.getItem('authToken');
  }

  // Set token in localStorage
  setToken(token) {
    localStorage.setItem('authToken', token);
  }

  // Remove token from localStorage
  removeToken() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
  }

  // Get user data from localStorage
  getUserData() {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  }

  // Set user data in localStorage
  setUserData(userData) {
    localStorage.setItem('userData', JSON.stringify(userData));
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getToken();
  }

  // Check if user is admin
  isAdmin() {
    const userData = this.getUserData();
    return userData && userData.is_staff;
  }

  // Generic API request method with better error handling
  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders['Authorization'] = `Token ${token}`;
    }

    // Handle FormData (for file uploads)
    // Handle FormData (for file uploads)
    if (options.body instanceof FormData) {
      delete defaultHeaders['Content-Type'];
    } else if (typeof options.body === 'string') {
      defaultHeaders['Content-Type'] = 'application/json';
    }
    const config = {
      method: 'GET',
      headers: defaultHeaders,
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      console.log('Making request to:', url);
      console.log('Request config:', config);
      
      const response = await fetch(url, config);
      
      // Handle different response types
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = await response.text();
      }

      console.log('Response status:', response.status);
      console.log('Response data:', data);

      if (!response.ok) {
        // Better error handling for different response formats
        let errorMessage = `HTTP error! status: ${response.status}`;
        
        if (typeof data === 'object' && data !== null) {
          // Handle Django REST framework error format
          if (data.detail) {
            errorMessage = data.detail;
          } else if (data.non_field_errors) {
            errorMessage = Array.isArray(data.non_field_errors) 
              ? data.non_field_errors.join(', ') 
              : data.non_field_errors;
          } else if (data.error) {
            errorMessage = data.error;
          } else {
            // Handle field-specific errors
            const errors = [];
            Object.keys(data).forEach(field => {
              if (Array.isArray(data[field])) {
                errors.push(`${field}: ${data[field].join(', ')}`);
              } else {
                errors.push(`${field}: ${data[field]}`);
              }
            });
            if (errors.length > 0) {
              errorMessage = errors.join('; ');
            }
          }
        } else if (typeof data === 'string') {
          errorMessage = data;
        }

        const error = new Error(errorMessage);
        error.status = response.status;
        error.data = data;
        throw error;
      }

      return {
        success: true,
        data,
        status: response.status
      };
    } catch (error) {
      console.error('API Request Error:', error);
      
      // If it's a network error or fetch failed
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        return {
          success: false,
          error: 'Network error. Please check if the server is running.',
          status: 0
        };
      }
      
      return {
        success: false,
        error: error.message,
        status: error.status || 500,
        data: error.data
      };
    }
  }

  async login(credentials) {
    console.log('Login credentials:', credentials);
    
    const response = await this.makeRequest('/auth/login/', {
      method: 'POST',
      body: JSON.stringify({
        username: credentials.username || credentials.email,
        password: credentials.password
      }),
    });

    if (response.success) {
      this.setToken(response.data.token);
      this.setUserData(response.data.user);
    }

    return response;
  }

 async register(userData) {
  console.log('Registration data:', userData);
  
  // If there's an image file, use FormData, otherwise use JSON
  if (userData.image instanceof File) {
    const formData = new FormData();
    Object.keys(userData).forEach(key => {
      if (userData[key] !== null && userData[key] !== undefined) {
        formData.append(key, userData[key]);
      }
    });
    
    const response = await this.makeRequest('/auth/register/', {
      method: 'POST',
      body: formData,
    });
    
    if (response.success) {
      this.setToken(response.data.token);
      this.setUserData(response.data.user);
    }
    
    return response;
  } else {
    // No image, use JSON
    const response = await this.makeRequest('/auth/register/', {
      method: 'POST',
      body: JSON.stringify({
        username: userData.username,
        email: userData.email,
        password: userData.password,
        confirm_password: userData.confirm_password,
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        mobile: userData.mobile || '',
        address: userData.address || ''
      }),
    });

    if (response.success) {
      this.setToken(response.data.token);
      this.setUserData(response.data.user);
    }

    return response;
  }
}
  async logout() {
    const response = await this.makeRequest('/auth/logout/', {
      method: 'POST',
    });

    // Remove token and user data regardless of response
    this.removeToken();
    
    return response;
  }

  // User Profile APIs
  async getUserProfile() {
    return await this.makeRequest('/user/profile/');
  }

 async updateUserProfile(profileData) {
  if (profileData.image instanceof File) {
    const formData = new FormData();
    Object.keys(profileData).forEach(key => {
      if (profileData[key] !== null && profileData[key] !== undefined) {
        formData.append(key, profileData[key]);
      }
    });
    return await this.makeRequest('/user/profile/', {
      method: 'PUT',
      body: formData,
    });
  } else {
    return await this.makeRequest('/user/profile/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }
}

  async changePassword(passwordData) {
    return await this.makeRequest('/user/change-password/', {
      method: 'POST',
      body: JSON.stringify(passwordData),
    });
  }

  // Category APIs
async getCategories() {
  const response = await this.makeRequest('/categories/');
  console.log('API getCategories response:', response); // Add this for debugging
  return response;
}

  async createCategory(categoryData) {
    return await this.makeRequest('/categories/', {
      method: 'POST',
      body: JSON.stringify(categoryData),
    });
  }

  async updateCategory(id, categoryData) {
    return await this.makeRequest(`/categories/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(categoryData),
    });
  }

  async deleteCategory(id) {
    return await this.makeRequest(`/categories/${id}/`, {
      method: 'DELETE',
    });
  }

  // Product APIs
 async getProducts(params = {}) {
  const queryString = new URLSearchParams(params).toString();
  const endpoint = queryString ? `/products/?${queryString}` : '/products/';
  const response = await this.makeRequest(endpoint);
  console.log('API getProducts response:', response); // Add this for debugging
  return response;
}

  async getProduct(id) {
    return await this.makeRequest(`/products/${id}/`);
  }

  async createProduct(productData) {
    const formData = new FormData();
    
    Object.keys(productData).forEach(key => {
      if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key]);
      }
    });

    return await this.makeRequest('/products/', {
      method: 'POST',
      body: formData,
    });
  }

  async updateProduct(id, productData) {
    const formData = new FormData();
    
    Object.keys(productData).forEach(key => {
      if (productData[key] !== null && productData[key] !== undefined) {
        formData.append(key, productData[key]);
      }
    });

    return await this.makeRequest(`/products/${id}/`, {
      method: 'PATCH',
      body: formData,
    });
  }

  async deleteProduct(id) {
    return await this.makeRequest(`/products/${id}/`, {
      method: 'DELETE',
    });
  }

  // Cart APIs
  async getCart() {
    return await this.makeRequest('/cart/');
  }

  async addToCart(productId, quantity = 1) {
    return await this.makeRequest('/cart/add/', {
      method: 'POST',
      body: JSON.stringify({
        product_id: productId,
        quantity: quantity
      }),
    });
  }

  async updateCartItem(itemId, quantity) {
    return await this.makeRequest(`/cart/item/${itemId}/update/`, {
      method: 'PUT',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId) {
    return await this.makeRequest(`/cart/item/${itemId}/remove/`, {
      method: 'DELETE',
    });
  }

  // Order APIs
  async getOrders() {
    return await this.makeRequest('/orders/');
  }

  async getOrder(id) {
    return await this.makeRequest(`/orders/${id}/`);
  }

  async createOrder(orderData) {
    return await this.makeRequest('/orders/', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  // Feedback APIs
  async getFeedbacks() {
    return await this.makeRequest('/feedback/');
  }

  async createFeedback(feedbackData) {
    return await this.makeRequest('/feedback/', {
      method: 'POST',
      body: JSON.stringify(feedbackData),
    });
  }

  // Carousel APIs
  async getCarousel() {
    return await this.makeRequest('/carousel/');
  }

  // Admin APIs
  async getAdminDashboard() {
    return await this.makeRequest('/admin/dashboard/');
  }

  async getAdminStatistics() {
    return await this.makeRequest('/admin/statistics/');
  }

  // Admin Order Management
  async getAdminOrders(status = '') {
    const endpoint = status ? `/admin/orders/?status=${status}` : '/admin/orders/';
    return await this.makeRequest(endpoint);
  }

  async getAdminOrder(orderId) {
    return await this.makeRequest(`/admin/orders/${orderId}/`);
  }

  async updateOrderStatus(orderId, status) {
    return await this.makeRequest(`/admin/orders/${orderId}/`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Admin User Management
  async getAdminUsers() {
  return await this.makeRequest('/admin/users/');
}

  async getAdminUser(userId) {
    return await this.makeRequest(`/admin/users/${userId}/`);
  }

  async updateUserStatus(userId, isActive) {
    return await this.makeRequest(`/admin/users/${userId}/`, {
      method: 'PUT',
      body: JSON.stringify({ is_active: isActive }),
    });
  }

  async deleteUser(userId) {
    return await this.makeRequest(`/admin/users/${userId}/`, {
      method: 'DELETE',
    });
  }

  // Admin Feedback Management
  async getAdminFeedbacks(status = '') {
    const endpoint = status ? `/admin/feedback/?status=${status}` : '/admin/feedback/';
    return await this.makeRequest(endpoint);
  }

  async getAdminFeedback(feedbackId) {
    return await this.makeRequest(`/admin/feedback/${feedbackId}/`);
  }

  async replyToFeedback(feedbackId, reply) {
    return await this.makeRequest(`/admin/feedback/${feedbackId}/`, {
      method: 'PUT',
      body: JSON.stringify({ admin_reply: reply }),
    });
  }

  async deleteFeedback(feedbackId) {
    return await this.makeRequest(`/admin/feedback/${feedbackId}/`, {
      method: 'DELETE',
    });
  }

  // Admin Carousel Management
  async getAdminCarousel() {
    return await this.makeRequest('/admin/carousel/');
  }

  async createCarouselItem(carouselData) {
    const formData = new FormData();
    
    Object.keys(carouselData).forEach(key => {
      if (carouselData[key] !== null && carouselData[key] !== undefined) {
        formData.append(key, carouselData[key]);
      }
    });

    return await this.makeRequest('/admin/carousel/', {
      method: 'POST',
      body: formData,
    });
  }

  async updateCarouselItem(id, carouselData) {
    const formData = new FormData();
    
    Object.keys(carouselData).forEach(key => {
      if (carouselData[key] !== null && carouselData[key] !== undefined) {
        formData.append(key, carouselData[key]);
      }
    });

    return await this.makeRequest(`/admin/carousel/${id}/`, {
      method: 'PUT',
      body: formData,
    });
  }

  async deleteCarouselItem(id) {
    return await this.makeRequest(`/admin/carousel/${id}/`, {
      method: 'DELETE',
    });
  }
  // Missing API methods
async searchProducts(searchTerm) {
  return await this.getProducts({ search: searchTerm });
}

async getProductsByCategory(categoryId) {
  return await this.getProducts({ category: categoryId });
}

// Clear entire cart
async clearCart() {
  const cart = await this.getCart();
  if (cart.success && cart.data.items) {
    const promises = cart.data.items.map(item => 
      this.removeFromCart(item.id)
    );
    return await Promise.all(promises);
  }
  return { success: true };
  
}
// Utility methods
  isTokenExpired() {
    const token = this.getToken();
    if (!token) return true;
    
    // Add token expiration logic if needed
    return false;
  }

  async refreshTokenIfNeeded() {
    if (this.isTokenExpired()) {
      this.removeToken();
      return false;
    }
    return true;
  }
}


// Create and export a singleton instance
const apiService = new ApiService();
export default apiService;