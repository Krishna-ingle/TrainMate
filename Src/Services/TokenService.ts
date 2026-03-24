import * as Keychain from 'react-native-keychain';
import { CommonActions } from '@react-navigation/native';

export class TokenStorage {
  private static SERVICE = 'com.trainmate.auth';
  private static USER_DATA_SERVICE = 'com.trainmate.userdata';
  private static TRAVEL_DATA_SERVICE = 'com.trainmate.traveldata';
  private static DEVICE_ID_SERVICE = 'com.trainmate.deviceid';

  // Saves both initial tokens
  static async saveTokens(access: string, refresh: string) {
    try {
      const tokenData = JSON.stringify({ access, refresh });
      console.log("tokenData:", tokenData);
      await Keychain.setGenericPassword('user_session', tokenData, {
        service: this.SERVICE,
        securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE
      });
    } catch (error) {
      console.error("Error saving tokens:", error);
    }
  }

  // Used by the Refresh Logic to swap tokens
  static async updateTokens(newAccess: string, newRefresh?: string) {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.SERVICE });
      let refresh = newRefresh;

      if (!refresh && credentials) {
        refresh = JSON.parse(credentials.password).refresh;
      }

      if (newAccess && refresh) {
        const tokenData = JSON.stringify({ access: newAccess, refresh });
        await Keychain.setGenericPassword('user_session', tokenData, { service: this.SERVICE });
        console.log("Tokens updated successfully");
      }
    } catch (error) {
      console.error("Error updating tokens:", error);
    }
  }

  static async updateAccessToken(newAccess: string) {
    return this.updateTokens(newAccess);
  }

  static async getAccessToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.SERVICE });
      return credentials ? JSON.parse(credentials.password).access : null;
    } catch (error) {
      return null;
    }
  }

  static async getRefreshToken(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.SERVICE });
      return credentials ? JSON.parse(credentials.password).refresh : null;
    } catch (error) {
      return null;
    }
  }

  static async clearTokens() {
    await Keychain.resetGenericPassword({ service: this.SERVICE });
  }

  static async clearAllAndLogout(navigation: any) {
    if (!navigation) return;

    try {
      await Keychain.resetGenericPassword({ service: this.SERVICE });
      await Keychain.resetGenericPassword({ service: this.DEVICE_ID_SERVICE });
      
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'LoginScreen' }],
        })
      );
    } catch (error) {
      console.error("Logout Error:", error);
    }
  }

  static async saveDeviceId(deviceId: string) {
    try {
      await Keychain.setGenericPassword('deviceId', deviceId, { 
        service: this.DEVICE_ID_SERVICE,
        securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE
      });
      console.log("💾 Device ID saved persistently:", deviceId);
    } catch (e) { console.error("Error saving deviceId:", e); }
  }

  static async getDeviceId(): Promise<string | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.DEVICE_ID_SERVICE });
      return credentials ? credentials.password : null;
    } catch (e) { return null; }
  }

  // Backward compatibility alias for any old bundles or components
  static async getOrCreateDeviceId(): Promise<string | null> {
    return this.getDeviceId();
  }

  static async saveUserData(userData: any) {
    try {
      await Keychain.setGenericPassword('userData', JSON.stringify(userData), { service: this.USER_DATA_SERVICE });
    } catch (e) { console.error(e); }
  }

  static async getUserData(): Promise<any | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.USER_DATA_SERVICE });
      return credentials ? JSON.parse(credentials.password) : null;
    } catch (e) { return null; }
  }

  static async saveTravelData(travelData: any) {
    try {
      await Keychain.setGenericPassword('travelData', JSON.stringify(travelData), { service: this.TRAVEL_DATA_SERVICE });
    } catch (e) { console.error(e); }
  }

  static async getTravelData(): Promise<any | null> {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.TRAVEL_DATA_SERVICE });
      return credentials ? JSON.parse(credentials.password) : null;
    } catch (e) { return null; }
  }
}