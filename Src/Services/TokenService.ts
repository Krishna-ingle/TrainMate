import * as Keychain from 'react-native-keychain';
import { CommonActions } from '@react-navigation/native';

export class TokenStorage {
  private static SERVICE = 'com.trainmate.auth';

  // Saves both initial tokens
  static async saveTokens(access: string, refresh: string) {
    try {
      const tokenData = JSON.stringify({ access, refresh });
      console.log("tokenData:", tokenData);
      await Keychain.setGenericPassword('user_session', tokenData, { 
          service: this.SERVICE,
          // We use SECURITY_LEVEL_HARDWARE to ensure the tokens are 
          // stored in the Android Keystore (The hardware chip)
          securityLevel: Keychain.SECURITY_LEVEL.SECURE_HARDWARE
      });
    } catch (error) {
      console.error("Error saving tokens:", error);
    }
  }

  // Used by the Refresh Logic to swap the old access token for a new one
  static async updateAccessToken(newAccess: string) {
    try {
      const credentials = await Keychain.getGenericPassword({ service: this.SERVICE });
      if (credentials) {
        const { refresh } = JSON.parse(credentials.password);
        const tokenData = JSON.stringify({ access: newAccess, refresh });
        await Keychain.setGenericPassword('user_session', tokenData, { service: this.SERVICE });
      }
    } catch (error) {
      console.error("Error updating access token:", error);
    }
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
    
    // This will now work because LoginScreen is always in the RootStack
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
}