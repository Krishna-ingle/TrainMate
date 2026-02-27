import { Alert } from "react-native";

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
        console.log("Registration Data:", regData);
        const response = await fetch('https://trainmate-9y7c.onrender.com/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(regData),
        });
        console.log("Registration API Response Status:", response.status);
        const data = await response.json();

        // Matching your API response: { "status": true, "comments": "string" }
        if (response.ok && data.status === true) {
            Alert.alert("Success", data.comments || "Account created successfully!");
            console.log("Account create API Response:", data);
            if (navigation) {
                navigation.navigate("TravelInfoScreen");
            }
        } else {
            // Handle 422 Validation errors (FastAPI style) or status: false
            const errorMessage = data.detail ? data.detail[0].msg : (data.comments || "Registration failed");
            Alert.alert("Registration Failed", errorMessage);
        }
    } catch (error) {
        console.error("Error during registration:", error);
        Alert.alert("Connection Error", "Could not connect to the server. Please try again later.");
    }
};