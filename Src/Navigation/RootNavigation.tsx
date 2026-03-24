import React, { useState, useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useDispatch } from "react-redux";
import { RootStackParamList } from "./NavigationType";
import { TokenStorage } from "../Services/TokenService";
import { setUserData } from "../Redux/slices/userInfoSlice";
import { setTravelInfo } from "../Redux/slices/travelInfoSlice";
import { DeviceEventEmitter } from 'react-native';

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
import { NotificationsScreen } from "../UserProfileActivity/NotificationsScreen";
import { ChatScreen } from "../MassageActivity/ChatScreen";
import NotificationService from "../Services/NotificationService";
import ThemedModal from "../UIComponent/ThemedModal";

const RootStack = createNativeStackNavigator<RootStackParamList>();
export const RootNavigation = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notifVisible, setNotifVisible] = useState(false);
  const [notifData, setNotifData] = useState({ title: '', body: '' });
  const dispatch = useDispatch();

  const checkAuth = async () => {
    try {
      const token = await TokenStorage.getAccessToken();
      if (token) {
        // Restore Redux State from local storage so the app works after a cold restart
        const savedUser = await TokenStorage.getUserData();
        const savedTravel = await TokenStorage.getTravelData();
        
        if (savedUser) dispatch(setUserData(savedUser));
        if (savedTravel) dispatch(setTravelInfo(savedTravel));
        
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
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

    const subscription = DeviceEventEmitter.addListener('auth_error', () => {
      setIsAuthenticated(false);
    });

    const notifSubscription = DeviceEventEmitter.addListener('show_notification', (data) => {
      setNotifData(data);
      setNotifVisible(true);
    });

    return () => {
      subscription.remove();
      notifSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      NotificationService.connect();
    } else {
      NotificationService.disconnect();
    }
  }, [isAuthenticated]);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {isLoading ? (
          <RootStack.Screen name="SplashScreen" component={SplashScreen} />
        ) : (
          <RootStack.Group screenOptions={{ animation: "fade" }}>
            {isAuthenticated ? (
               <RootStack.Screen name="BottomTabs" component={BottomTabs} />
            ) : (
               <RootStack.Screen name="LoginScreen" component={LoginScreen} />
            )}
            
            {/* Keeping all other routes available so manual navigation/resets don't fail */}
            {isAuthenticated && <RootStack.Screen name="LoginScreen" component={LoginScreen} />}
            {!isAuthenticated && <RootStack.Screen name="BottomTabs" component={BottomTabs} />}

            <RootStack.Screen name="EmailAuthScreen" component={EmailAuthScreen} />
            <RootStack.Screen name="RegistrationScreen" component={RegistrationScreen} />
            <RootStack.Screen name="TravelInfoScreen" component={TravelInfoScreen} />
            <RootStack.Screen name="RequestsScreen" component={RequestsScreen} />
            <RootStack.Screen name="FriendsScreen" component={FriendsScreen} />
            <RootStack.Screen name="SentRequestsScreen" component={SentRequestsScreen} />
            <RootStack.Screen name="NotificationsScreen" component={NotificationsScreen} options={{ headerShown: false }} />
            <RootStack.Screen 
               name="ChatScreen" 
               component={ChatScreen} 
               options={{ headerShown: false }} 
            />
          </RootStack.Group>
        )}
      </RootStack.Navigator>

      <ThemedModal
        visible={notifVisible}
        title={notifData.title}
        message={notifData.body}
        onConfirm={() => setNotifVisible(false)}
        onClose={() => setNotifVisible(false)}
        confirmText="OK"
        hideCancel={true}
      />
    </NavigationContainer>
  );
};