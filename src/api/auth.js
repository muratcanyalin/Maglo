import client from './client';

export const auth = {
  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Response with user data and accessToken
   */
  login: async (email, password) => {
    const response = await client.post('/users/login', {
      email,
      password,
    });
    return response;
  },

  /**
   * Register a new user
   * @param {string} name - User full name
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Response with success status
   */
  register: async (name, email, password) => {
    const response = await client.post('/users/register', {
      fullName: name,
      email,
      password,
    });
    return response;
  },

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile data
   */
  me: async () => {
    const response = await client.get('/users/profile');
    return response;
  },

  /**
   * Logout current user
   * @returns {Promise<void>}
   */
  logout: async () => {
    try {
      await client.post('/users/logout');
    } catch (error) {
      // Ignore logout errors - user might already be logged out
      console.warn('Logout error:', error.message);
    }
    // Always remove token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
    }
  },

  /**
   * Refresh access token
   * @returns {Promise<Object>} New token data
   */
  refreshToken: async () => {
    const response = await client.post('/users/refresh-token');
    return response;
  },
};