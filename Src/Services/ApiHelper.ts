import axios from 'axios';
import { Alert, DeviceEventEmitter } from 'react-native';
import { TokenStorage } from './TokenService';

const BASE_URL = 'https://trainmate-9y7c.onrender.com';

const ApiHelper = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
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

        const deviceId = await TokenStorage.getDeviceId() || "android_device_id";
        console.log("🔄 [REFRESH] Using Device ID:", deviceId);

        // Format refresh as JSON per backend schema
        const refreshParams = {
          refresh_token: refreshToken,
          device_id: deviceId
        };

        console.log("🔄 Attempting token refresh...");
        const res = await axios.post(`${BASE_URL}/token/refresh`, refreshParams, {
          headers: { 'Content-Type': 'application/json' }
        });

        if (res.data.status === true) {
          const newAccess = res.data.access_token;
          const newRefresh = res.data.refresh_token; // Check if backend rotates refresh tokens

          await TokenStorage.updateTokens(newAccess, newRefresh);

          console.log("✅ Token refreshed successfully");
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return axios(originalRequest);
        } else {
          console.warn("❌ Refresh failed:", res.data.comments);
          throw new Error(res.data.comments || "Refresh Failed");
        }
      } catch (refreshErr: any) {
        console.error("🚨 Refresh Error:", refreshErr.message);
        await TokenStorage.clearTokens();
        DeviceEventEmitter.emit('auth_error');
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export default ApiHelper;