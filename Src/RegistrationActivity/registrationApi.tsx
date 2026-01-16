import { Alert } from "react-native";

interface RegData {
        first_name:string;
        last_name:string;
        email:string;
        mob_no:string;
        password:string;
    }

export const RegistrationApi = async (regData: RegData, navigation?: any): Promise<void> => {
    const requestId = `admin_reg_${Date.now()}`;
    
    
    try {
        // // Show loading screen - ADD THIS LINE
        // LoadingManager.showLoading(requestId, "Creating admin account...");
        
        const response = await fetch('https://trainmate-9y7c.onrender.com/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(regData),
        });

        const contentType = response.headers.get('content-type');
        let data;
        if (contentType && contentType.indexOf('application/json') !== -1) {
            data = await response.json();
        } else {
            data = await response.text();
        }                
        
        if (response.ok) {
             Alert.alert("Registration Successful", JSON.stringify(data));
                        if (navigation) {
                            navigation.navigate("TravelInfoScreen");
                        }
                   
            console.log("Registration data:", data);
        } else {
            Alert.alert("Registration Failed", data.message || "Please try again");
        }
    } catch (error) {
        console.error("Error during registration:", error);
        Alert.alert("Registration Error", "An error occurred. Please try again.");
    } finally {
        // Hide loading screen - ADD THIS LINE  
        Alert.alert("Process Completed", "The registration process has completed.");
        console.log("Registration process finalized.");
    }
};
