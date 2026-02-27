import { Alert } from "react-native";
import ApiHelper from "../Services/ApiHelper"; 
import { TokenStorage } from "../Services/TokenService";

export const loginApi = async (loginData: any, navigation?: any): Promise<void> => {
  try {
    // 1. Prepare URL Encoded Body
  const details: any = {
  username: loginData.username,
  password: loginData.password,
};

    const formBody = Object.keys(details)
      .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(details[key]))
      .join('&');

    // 2. Execute Request
    const response = await ApiHelper.post('/login', formBody, {
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json' 
      },
    });

    const { status, access_token, refresh_token, data } = response.data;

    if (status === true && access_token) {
      await TokenStorage.saveTokens(access_token, refresh_token);
      console.log("Login successful, tokens saved.");
      console.log("User Data:", data);
      if (navigation) {
        navigation.reset({
          index: 0,
          routes: [{ name: "BottomTabs" }],
        });
      }
    } else {
      Alert.alert("Login Failed", response.data?.comments || "Check credentials.");
    }

  } catch (error: any) {
    console.error("Login Error:", error.response?.data || error.message);
    const serverMsg = error.response?.data?.detail?.[0]?.msg || "Invalid credentials or server error.";
    Alert.alert("Authentication Error", serverMsg);
  }
};