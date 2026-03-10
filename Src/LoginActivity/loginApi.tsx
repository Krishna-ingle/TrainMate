import { Alert } from "react-native";
import ApiHelper from "../Services/ApiHelper"; 
import { TokenStorage } from "../Services/TokenService";
import { setTravelInfo } from '../Redux/slices/travelInfoSlice';
import { setUserData } from '../Redux/slices/userInfoSlice';

export const loginApi = async (loginData: any, navigation: any, dispatch: any): Promise<void> => {
  try {
    const details: any = {
      username: loginData.username,
      password: loginData.password,
    };

    const formBody = Object.keys(details)
      .map(key => encodeURIComponent(key) + '=' + encodeURIComponent(details[key]))
      .join('&');

    const response = await ApiHelper.post('/login', formBody, {
      headers: { 
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json' 
      },
    });

    const { status, access_token, refresh_token, data } = response.data;

    // DEBUG LOG: See exactly what the API sent back
    console.log("FULL API DATA:", JSON.stringify(data, null, 2));

    if (status === true && access_token) {
      await TokenStorage.saveTokens(access_token, refresh_token);
      
      // 1. Update User Data
      dispatch(setUserData({
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        mob_no: data.mob_no,
        gender: data.gender,
        user_id: data.user_id,
      }));

      // 2. Update Travel Info
      // We check if source_name exists. If it's null, we still dispatch nulls 
      // to clear any old data from previous users.
      dispatch(setTravelInfo({
        soureceStation: data.source_name || null,
        sourceLat: data.src_lat || null,
        soureceLon: data.src_long || null, // API uses src_long, Redux uses soureceLon
        destinationStation: data.dest_name || null,
        destinationLat: data.dest_lat || null,
        destinationLon: data.dest_long || null,
        sourceTime: data.start_time || null,
        destinationTime: data.end_time || null,
        officeName: data.office_name || null,
      }));

      console.log(`Login Success. User: ${data.first_name}, Station: ${data.source_name}`);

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
    const serverMsg = error.response?.data?.comments || "Invalid credentials or server error.";
    Alert.alert("Authentication Error", serverMsg);
  }
};