import { Alert } from "react-native";

interface LoginData {
    password: string;
    mob_no: string;
}


export const loginWithMobileApi = async (LoginData: LoginData, navigation?: any): Promise<void> => {
    const requestId = `admin_reg_${Date.now()}`;
    
    
    try {
        // // Show loading screen - ADD THIS LINE
        // LoadingManager.showLoading(requestId, "Creating admin account...");
        
        const response = await fetch('https://trainmate-9y7c.onrender.com/login/mobile/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(LoginData),
        });

        const contentType = response.headers.get('content-type');
        let data;
        if (contentType && contentType.indexOf('application/json') !== -1) {
            data = await response.json();
        } else {
            data = await response.text();
        }                
        
        if (response.ok) {
             Alert.alert("Login Successful", JSON.stringify(data));
                        if (navigation) {
                            navigation.navigate("HomeScreen");
                        }
                   
            console.log("Login data:", data);
        } else {
            Alert.alert("Login Failed", data.message || "Please try again");
        }
    } catch (error) {
        console.error("Error during login:", error);
        Alert.alert("Login Error", "An error occurred. Please try again.");
    } finally {
        // Hide loading screen - ADD THIS LINE  
        console.log("Login process finalized.");
    }
};
