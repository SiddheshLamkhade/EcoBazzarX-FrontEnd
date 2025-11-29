// Mock Auth Service - Ready for Spring Boot Backend Integration
// API Endpoint: http://localhost:8080/api/auth
//   Password: EcoAdmin@2024
//
// For testing Seller/Customer accounts:
//   - Sign up as Customer: Instant access to customer dashboard
//   - Sign up as Seller: Account will be in PENDING status until admin approves
//   - Social login (Google/Facebook): Creates customer account automatically
//   - OTP Login: Use any phone number and OTP: 123456
//
// Admin cannot sign up - only login with predefined credentials above

// Mock users database (replace with actual API calls)
const MOCK_USERS = [
  {
    id: 'admin-001',
    email: 'admin@ecobazaarx.com',
    name: 'System Administrator',
    role: 'ADMIN',
    carbonPoints: 0,
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// Dummy Admin Credentials
export const ADMIN_CREDENTIALS = {
  email: 'admin@ecobazaarx.com',
  password: 'EcoAdmin@2024',
};

class AuthService {
  constructor() {
    this.API_BASE = '/api/auth'; // Spring Boot backend (proxied)
    this.TOKEN_KEY = 'ecobazaarx_token';
    this.USER_KEY = 'ecobazaarx_user';
    this.MOCK_MODE = false; // Set to false to use real backend API
  }

  getCurrentUser() {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  saveSession(user, token) {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem('lastActivity', Date.now().toString());
  }

  async login(email, password) {
    if (this.MOCK_MODE) {
      // Mock implementation
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Check admin credentials
          if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
            const adminUser = MOCK_USERS[0];
            this.saveSession(adminUser, 'mock-admin-token');
            resolve(adminUser);
            return;
          }

          // Check other mock users
          const user = MOCK_USERS.find((u) => u.email === email);
          if (user && password === 'password123') {
            this.saveSession(user, 'mock-token-' + user.id);
            resolve(user);
          } else {
            reject(new Error('Invalid email or password'));
          }
        }, 800);
      });
    }

    // Real API call - backend accepts both username and email
    const response = await fetch(`${this.API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        username: email, // Backend will auto-detect if it's email or username
        password: password 
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Login failed' }));
      throw new Error(errorData.message || 'Invalid email or password');
    }

    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.message || 'Login failed');
    }

    // Map backend response to frontend user structure
    const user = {
      id: data.user.id,
      username: data.user.username,
      email: data.user.email,
      name: `${data.user.firstName} ${data.user.lastName}`.trim() || data.user.username,
      firstName: data.user.firstName,
      lastName: data.user.lastName,
      phone: data.user.phone,
      role: data.user.role,
      sellerStatus: data.user.sellerStatus,
      createdAt: data.user.createdAt,
      carbonPoints: 0, // Will be fetched from user profile if needed
    };
    
    this.saveSession(user, data.token);
    return user;
  }

    async loginWithUsername(username, password) {
      // Send request to backend with username instead of email
      const response = await fetch('/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Login failed: Invalid credentials');
      }

      const data = await response.json();
    
      if (data.success) {
        // Save user object with token
        const user = {
          id: data.user.id,
          username: data.user.username,
          email: data.user.email,
          firstName: data.user.firstName,
          lastName: data.user.lastName,
          role: data.user.role,
          sellerStatus: data.user.sellerStatus,
        };
        this.saveSession(user, data.token);
        return user;
      } else {
        throw new Error(data.message || 'Login failed');
      }
    }
  async loginWithGoogle() {
    if (this.MOCK_MODE) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const user = {
            id: 'google-' + Date.now(),
            email: 'user@gmail.com',
            name: 'Google User',
            role: 'USER',
            carbonPoints: 100,
            createdAt: new Date().toISOString(),
          };
          this.saveSession(user, 'mock-google-token');
          resolve(user);
        }, 1000);
      });
    }

    // Real implementation would use Google OAuth
    const response = await fetch(`${this.API_BASE}/oauth/google`, {
      method: 'POST',
    });
    const data = await response.json();
    this.saveSession(data.user, data.token);
    return data.user;
  }

  async loginWithFacebook() {
    if (this.MOCK_MODE) {
      return new Promise((resolve) => {
        setTimeout(() => {
          const user = {
            id: 'fb-' + Date.now(),
            email: 'user@facebook.com',
            name: 'Facebook User',
            role: 'USER',
            carbonPoints: 100,
            createdAt: new Date().toISOString(),
          };
          this.saveSession(user, 'mock-fb-token');
          resolve(user);
        }, 1000);
      });
    }

    const response = await fetch(`${this.API_BASE}/oauth/facebook`, {
      method: 'POST',
    });
    const data = await response.json();
    this.saveSession(data.user, data.token);
    return data.user;
  }

  async loginWithOTP(phone, otp) {
    if (this.MOCK_MODE) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          if (otp === '123456') {
            const user = {
              id: 'otp-' + Date.now(),
              email: `${phone}@ecobazaarx.com`,
              name: 'OTP User',
              role: 'USER',
              phone,
              carbonPoints: 50,
              createdAt: new Date().toISOString(),
            };
            this.saveSession(user, 'mock-otp-token');
            resolve(user);
          } else {
            reject(new Error('Invalid OTP'));
          }
        }, 800);
      });
    }

    const response = await fetch(`${this.API_BASE}/login/otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, otp }),
    });

    if (!response.ok) {
      throw new Error('OTP verification failed');
    }

    const data = await response.json();
    this.saveSession(data.user, data.token);
    return data.user;
  }

  async signup(data) {
    if (this.MOCK_MODE) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // Check if email already exists
          if (MOCK_USERS.some((u) => u.email === data.email)) {
            reject(new Error('Email already registered'));
            return;
          }

          const user = {
            id: 'user-' + Date.now(),
            email: data.email,
            name: data.name,
            role: data.role,
            phone: data.phone,
            sellerStatus: data.role === 'SELLER' ? 'PENDING' : undefined,
            carbonPoints: 100,
            createdAt: new Date().toISOString(),
          };

          MOCK_USERS.push(user);
          this.saveSession(user, 'mock-token-' + user.id);
          resolve(user);
        }, 1000);
      });
    }

    // Real API call - map frontend data to backend RegisterRequest format
    const [firstName, ...lastNameParts] = (data.name || '').split(' ');
    const lastName = lastNameParts.join(' ') || firstName;
    
    const registerRequest = {
      username: data.email.split('@')[0], // Generate username from email
      email: data.email,
      password: data.password,
      firstName: firstName || 'User',
      lastName: lastName || '',
      phone: data.phone || '',
      role: data.role || 'USER'
    };

    const response = await fetch(`${this.API_BASE}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerRequest),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Signup failed' }));
      throw new Error(errorData.message || 'Registration failed');
    }

    const result = await response.json();
    
    if (!result.success) {
      throw new Error(result.message || 'Signup failed');
    }

    // Map backend response to frontend user structure
    const user = {
      id: result.user.id,
      username: result.user.username,
      email: result.user.email,
      name: `${result.user.firstName} ${result.user.lastName}`.trim() || result.user.username,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      phone: result.user.phone,
      role: result.user.role,
      createdAt: result.user.createdAt,
      carbonPoints: 0,
      sellerStatus: result.user.sellerStatus || (result.user.role === 'SELLER' ? 'PENDING' : undefined),
    };
    
    this.saveSession(user, result.token);
    return user;
  }

  async sendOTP(phone) {
    if (this.MOCK_MODE) {
      return new Promise((resolve) => {
        setTimeout(() => {
          console.log('Mock OTP sent to:', phone, '- Use: 123456');
          resolve();
        }, 500);
      });
    }

    const response = await fetch(`${this.API_BASE}/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });

    if (!response.ok) {
      throw new Error('Failed to send OTP');
    }
  }

  logout() {
    localStorage.removeItem(this.USER_KEY);
    localStorage.removeItem(this.TOKEN_KEY);
    // Clear other user-specific data
    localStorage.removeItem('ecobazaarx_cart');
    localStorage.removeItem('userSettings');
    localStorage.removeItem('currentUser');
  }

  async getUserProfile() {
    const response = await fetch('/api/user/profile', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user profile');
    }

    const profile = await response.json();
    
    // Update stored user with latest data
    const currentUser = this.getCurrentUser();
    if (currentUser) {
      const updatedUser = {
        ...currentUser,
        carbonPoints: profile.carbonPoints,
        carbonSaved: profile.carbonSaved,
        badge: profile.badge,
      };
      localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
    }
    
    return profile;
  }
}

export const authService = new AuthService();
