import { Alert } from "react-native";
import ApiHelper from "../Services/ApiHelper"; // Using ApiHelper for consistency
import { TokenStorage } from "../Services/TokenService";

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

        const { status, access_token, refresh_token, comments } = response.data;

        if (status === true && access_token) {
            await TokenStorage.saveTokens(access_token, refresh_token);
            console.log("Registration successful, tokens saved.");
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