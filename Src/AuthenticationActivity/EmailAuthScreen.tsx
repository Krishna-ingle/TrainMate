import React from 'react';
import {
    View,
    Text,
    SafeAreaView,
    TouchableOpacity
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
import HomeScreen from '../HomeActivity/HomeScreen';
import LoginScreen from '../LoginActivity/loginScreen';
export const EmailAuthScreen = () =>{ 
    
   const navigation = useNavigation() as any;

    return(
        <SafeAreaView>
            <View>
                <Text>EmailAuth</Text>
                <TouchableOpacity onPress={() => {navigation.navigate(LoginScreen)}}>
                    <Text>Login</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}