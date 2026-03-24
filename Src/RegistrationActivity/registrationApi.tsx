import { Alert } from "react-native";
import ApiHelper from "../Services/ApiHelper"; // Using ApiHelper for consistency
import { TokenStorage } from "../Services/TokenService";
import NotificationService from "../Services/NotificationService";

interface RegData {
    first_name: string;
    last_name: string;
    email: string;
    mob_no: string;
    gender: string;
    password: string;
}

export const RegistrationApi = async (regData: RegData, navigation?: any): Promise<void> => {
    try {
        console.log("Starting Registration for:", regData.email);

        // 1. Execute Request using ApiHelper
        const response = await ApiHelper.post('/register/', regData, {
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
        });

        const { status, access_token, refresh_token, comments, device_id } = response.data;

        if (status === true && access_token) {
            await TokenStorage.saveTokens(access_token, refresh_token);
            
            // Save Device ID returned from backend
            const finalDeviceId = device_id || response.data.data?.device_id;
            if (finalDeviceId) {
                await TokenStorage.saveDeviceId(finalDeviceId);
                console.log("📝 [REGISTRATION] Saved Backend Device ID:", finalDeviceId);
            }
            console.log("Registration successful, tokens saved.");

            // Connect to notifications after registration
            NotificationService.connect();

            // Register Device FCM Token for Background push notifications
            NotificationService.registerDevice();

            Alert.alert("Success", comments || "Account created successfully!");

            if (navigation) {
                navigation.reset({
                    index: 0,
                    routes: [{ name: "TravelInfoScreen" }],
                });
            }
        } else {
            Alert.alert("Registration Failed", comments || "Please check your details.");
        }

    } catch (error: any) {
        console.error("Registration Error:", error.response?.data || error.message);

        let errorMessage = "Could not connect to the server.";

        if (error.response?.data?.detail) {
            errorMessage = error.response.data.detail[0].msg || "Validation error";
        } else if (error.response?.data?.comments) {
            errorMessage = error.response.data.comments;
        }

        Alert.alert("Registration Failed", errorMessage);
    }
};