import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RootStackParamList } from "./NavigationType";
import { TokenStorage } from "../Services/TokenService";

// Import screens
import { EmailAuthScreen } from "../AuthenticationActivity/EmailAuthScreen";
import SplashScreen from "../SplashScreenActivity/splashScreen";
import LoginScreen from "../LoginActivity/loginScreen";
import { RegistrationScreen } from "../RegistrationActivity/registrationScreen";
import { TravelInfoScreen } from "../TravelIData/TravelInfoScreen";
import { BottomTabs } from "../BottomManuBar/mainPage";

const RootStack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigation = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Function to refresh auth state (Can be passed down or triggered by events)
  const checkAuth = async () => {
    try {
      const token = await TokenStorage.getAccessToken();
      setIsAuthenticated(!!token);
    } catch (e) {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Initial check
    setTimeout(() => {
      checkAuth();
    }, 1500);
  }, []);

  return (
    <NavigationContainer>
      <RootStack.Navigator 
        screenOptions={{ headerShown: false }}
        // The magic happens here: we define the initial route based on auth
        initialRouteName={isAuthenticated ? "BottomTabs" : "LoginScreen"}
      >
        {isLoading ? (
          <RootStack.Screen name="SplashScreen" component={SplashScreen} />
        ) : (
          /* By putting all screens here, they are ALWAYS available 
             to be 'Reset' or 'Dispatched' to. 
          */
          <>
            {/* Auth Screens */}
            <RootStack.Screen name="LoginScreen" component={LoginScreen} />
            <RootStack.Screen name="EmailAuthScreen" component={EmailAuthScreen} />
            <RootStack.Screen name="RegistrationScreen" component={RegistrationScreen} />
            <RootStack.Screen name="TravelInfoScreen" component={TravelInfoScreen} />
            
            {/* Main App Screens */}
            <RootStack.Screen name="BottomTabs" component={BottomTabs} />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};