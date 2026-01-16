 import React from "react";
 import { NavigationContainer } from "@react-navigation/native";
 import {createNativeStackNavigator} from "@react-navigation/native-stack"
import { RootStackParamList } from "./NavigationType";


// Import screens
import { EmailAuthScreen } from "../AuthenticationActivity/EmailAuthScreen";
import SplashScreen from "../SplashScreenActivity/splashScreen";
// import HomeScreen from "../HomeActivity/HomeScreen";
import LoginScreen from "../LoginActivity/loginScreen";
import { RegistrationScreen } from "../RegistrationActivity/registrationScreen";
import { TravelInfoScreen } from "../TravelIData/TravelInfoScreen";
import { BottomTabs } from "../BottomManuBar/mainPage";


 // Create RootStack variable
 const RootStack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigation = () =>{
    return(
        <NavigationContainer>
            <RootStack.Navigator screenOptions={{headerShown:false}}>
                <RootStack.Screen name="TravelInfoScreen" component={TravelInfoScreen} />
                <RootStack.Screen name = "RegistrationScreen" component={RegistrationScreen} />
                <RootStack.Screen name="SplashScreen" component={SplashScreen} />
                <RootStack.Screen name= "EmailAuthScreen" component={EmailAuthScreen} />
                <RootStack.Screen name = "LoginScreen" component={LoginScreen} />
                <RootStack.Screen name="MainTabs" component={BottomTabs} />
                </RootStack.Navigator>
        </NavigationContainer>
    )
    }