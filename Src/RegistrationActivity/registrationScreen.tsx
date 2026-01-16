import React, { useState, useRef } from "react";
import {
    View,
    SafeAreaView,
    Text,
    StyleSheet,
    Alert,
    Image,
    TouchableOpacity,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    ScrollView,
    Pressable,
} from "react-native";

import InputText from "../UIComponent/inputText";
import RegistrationScreenImg from "../Asset/Icon&img/Images/RegistrationScreenImg.png";
import colors from "../Assets/colors"
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import{ RootStackParamList } from "../Navigation/NavigationType";
import { RegistrationApi } from "./registrationApi";

// ✅ FIXED - Simple navigation typing
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const RegistrationScreen = () => {
        

    const [first_name, setfirst_name] = useState('');
    const [last_name, setlast_name] = useState('');
    const [useremail, setUserEmail] = useState('');
    const [userMobNo, setUserMobNo] = useState('');
    const [userpassword, setUserPassword] = useState('');
    const [userconfirmPassword, setUserConfirmPassword] = useState('');

    const navigation = useNavigation() as any; // This bypasses TypeScript errors
    
    const scrollRef = useRef<ScrollView>(null);

    const RegData = {
        first_name:first_name,
        last_name:last_name,
        email:useremail,
        mob_no:userMobNo,
        password:userpassword
    }
    

    // ✅ FIXED - Simplified navigation handler
    const handleNavigation = async () => {
         if (!first_name.trim()) {
              Alert.alert('Error', 'Please enter First Name');
              return;
            }else if(!last_name.trim()){
                Alert.alert('Error', 'Please enter Last Name');
            }else if(!useremail.trim() || useremail.indexOf('@gmail.com') === -1){
                Alert.alert('Error', 'Please enter Email');
            }else if(!userMobNo.trim() || userMobNo.length < 10){
                Alert.alert('Error', 'Please enter valid Mobile Number');
            }else if(!userpassword.trim() || userpassword.length < 6){
                Alert.alert('Error', 'Password must be at least 6 characters long');
            }else if(userpassword !== userconfirmPassword){
                Alert.alert('Error', 'Passwords do not match');
            }else {
                try {
                    await RegistrationApi(RegData, navigation);
            
                } catch (error) {
                    console.error("Navigation error:", error);
                    Alert.alert("Navigation Error", "Could not navigate to screen");
                }
            }
    };

    return (
        <SafeAreaView style={{ flex: 1, marginTop: 40 }}>
            <KeyboardAvoidingView style={{ flex: 1 }}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <ScrollView
                        ref={scrollRef}
                        contentContainerStyle={style.container}
                        keyboardShouldPersistTaps="always"
                        keyboardDismissMode="on-drag"
                        showsVerticalScrollIndicator={false}>
                        
                        {/* Heading Section */}
                        <View style={style.HeadindSection}>
                            <View style={{ flexDirection: 'column' }}>
                                <Text style={style.headingText}>Getting Started!</Text>
                                <Text style={{ width: 150, marginTop: 5 }}>
                                    Create an account to continue
                                </Text>
                            </View>
                            {/* <Image
                                source={RegistrationScreenImg}
                                style={{ width: 160, height: 180, resizeMode: 'center' }}
                            /> */}
                        </View>

                        {/* Input Section */}
                        <View style={style.MainContainer}>
                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={first_name}
                                    onChangeText={setfirst_name}
                                    placeholder="Enter First Name"
                                    secureTextEntry={false}
                                />
                            </View>

                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={last_name}
                                    onChangeText={setlast_name}
                                    placeholder="Enter Last Name"
                                    secureTextEntry={false}
                                />
                            </View>
                            
                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={useremail}
                                    onChangeText={setUserEmail}
                                    placeholder="Enter Email"
                                    secureTextEntry={false}
                                    onFocus={() => scrollRef.current?.scrollTo({ y: 100 })}
                                />
                            </View>

                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={userMobNo}
                                    onChangeText={setUserMobNo}
                                    placeholder="Enter Mobile Number"
                                    secureTextEntry={false}
                                    onFocus={() => scrollRef.current?.scrollTo({ y: 200 })}
                                />
                            </View>

                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={userpassword}
                                    onChangeText={setUserPassword}
                                    placeholder="Enter Password"
                                    secureTextEntry={false}
                                    onFocus={() => scrollRef.current?.scrollTo({ y: 300 })}
                                />
                            </View>
                            <View style={style.InputTextContainer}>
                                <InputText
                                    value={userconfirmPassword}
                                    onChangeText={setUserConfirmPassword}
                                    placeholder="Confirm Password"
                                    secureTextEntry={false}
                                    onFocus={() => scrollRef.current?.scrollTo({ y: 300 })}
                                />
                            </View>

                            {/* ✅ FIXED - Register Button */}
                            <Pressable 
    onPress={handleNavigation}
    style={({ pressed }) => ({
        backgroundColor: pressed ? '#1e7b3a' : colors.gradientColorTow,
        padding: 15,
        borderRadius: 8,
        width: '85%',
        alignItems: 'center',
        marginVertical: 20,
        elevation: 3,
    })}
>
    <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>
        Register
    </Text>
</Pressable>

                            {/* ✅ FIXED - Login Button */}
                            <TouchableOpacity 
                                onPress={() => {
                                    console.log("Login button pressed");
                                    navigation.navigate("LoginScreen");
                                }}
                                style={{ padding: 10 }}
                            >
                                <Text>
                                    Already have an account?
                                    <Text style={{ color: colors.gradientColorTow, fontWeight: '500' }}> Login</Text>
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const style = StyleSheet.create({
    container: {
        flexGrow: 1,
        paddingBottom: 50,
    },
    MainContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    },
    HeadindSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    headingText: {
        fontSize: 24,
        fontWeight: '600',
        color: colors.headingBlackColor,
    },
    InputTextContainer: {
        width: "100%",
        alignItems: 'center',
        marginBottom: 15,
    },
});
