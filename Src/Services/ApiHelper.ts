import axios from 'axios';
import { Alert } from 'react-native';
import { TokenStorage } from './TokenService';

const BASE_URL = 'https://trainmate-9y7c.onrender.com';

const ApiHelper = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // Increased for Render "cold starts"
  headers: { 'Content-Type': 'application/json' },
});

ApiHelper.interceptors.request.use(
  async (config) => {
    const token = await TokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

ApiHelper.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Prevent refresh loop if the refresh call itself fails or it's the login call
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/login')) {
      originalRequest._retry = true;

      try {
        const refreshToken = await TokenStorage.getRefreshToken();
        if (!refreshToken) throw new Error("No Refresh Token");

        // Format refresh as form-data
        const refreshParams = `refresh_token=${encodeURIComponent(refreshToken)}`;

        const res = await axios.post(`${BASE_URL}/refresh`, refreshParams, {
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        if (res.data.status === true) {
          const newAccess = res.data.access_token;
          await TokenStorage.updateAccessToken(newAccess);
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return axios(originalRequest);
        }
      } catch (refreshErr) {
        await TokenStorage.clearTokens();
        // Only show alert if it wasn't a manual logout
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export default ApiHelper;