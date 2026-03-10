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
import { RequestsScreen } from "../UserProfileActivity/RequestsScreen";
import { FriendsScreen } from "../UserProfileActivity/FriendsScreen";
import { SentRequestsScreen } from "../UserProfileActivity/SentRequestsScreen";
const RootStack = createNativeStackNavigator<RootStackParamList>();
export const RootNavigation = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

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
    // Small delay to ensure splash screen is visible
    setTimeout(() => {
      checkAuth();
    }, 1500);
  }, []);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isLoading ? (
          // 1. While loading, define ONLY the SplashScreen
          // Note: No initialRouteName needed here, it defaults to the first screen
          <RootStack.Screen name="SplashScreen" component={SplashScreen} />
        ) : (
          // 2. Once loaded, define the rest of the app
          <>
            <RootStack.Group  screenOptions={{ animation: "fade" }}>
              <RootStack.Screen 
                name="LoginScreen" 
                component={LoginScreen} 
              />
              <RootStack.Screen name="EmailAuthScreen" component={EmailAuthScreen} />
              <RootStack.Screen name="RegistrationScreen" component={RegistrationScreen} />
              <RootStack.Screen name="TravelInfoScreen" component={TravelInfoScreen} />
              <RootStack.Screen name="BottomTabs" component={BottomTabs} />
              <RootStack.Screen name="RequestsScreen" component={RequestsScreen} />
              <RootStack.Screen name="FriendsScreen" component={FriendsScreen} />
              <RootStack.Screen name="SentRequestsScreen" component={SentRequestsScreen} />

             </RootStack.Group>
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};