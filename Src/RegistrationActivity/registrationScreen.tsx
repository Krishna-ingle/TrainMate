import React, { useState, useRef } from "react";
import {
    View,
    SafeAreaView,
    Text,
    StyleSheet,
    Alert,
    TouchableOpacity,
    KeyboardAvoidingView,
    TouchableWithoutFeedback,
    Keyboard,
    ScrollView,
    Platform,
    StatusBar,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import InputText from "../UIComponent/inputText";
import colors from "../Assets/colors"; 
import { RegistrationApi } from "./registrationApi";

export const RegistrationScreen = () => {
    const navigation = useNavigation() as any;
    const scrollRef = useRef<ScrollView>(null);

    // State Management
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [mobNo, setMobNo] = useState('');
    const [gender, setGender] = useState('male'); 
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleRegister = async () => {
        // Validation Logic
        if (!firstName.trim() || !lastName.trim()) {
            Alert.alert('Error', 'Please enter your full name');
            return;
        }
        if (!email.includes('@')) {
            Alert.alert('Error', 'Please enter a valid email');
            return;
        }
        if (mobNo.length < 10) {
            Alert.alert('Error', 'Enter a valid 10-digit mobile number');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        const regData = {
            first_name: firstName,
            last_name: lastName,
            email: email,
            mob_no: mobNo,
            gender: gender,
            password: password
        };

        await RegistrationApi(regData, navigation);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <StatusBar barStyle="dark-content" />
            <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"} 
                style={{ flex: 1 }}
            >
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <ScrollView
                        ref={scrollRef}
                        contentContainerStyle={styles.scrollContainer}
                        showsVerticalScrollIndicator={false}
                    >
                        {/* Header Section: Uber Style Left-Aligned */}
                        <View style={styles.header}>
                            <Text style={styles.title}>Create account</Text>
                            <View style={styles.brandUnderline} />
                            <Text style={styles.subtitle}>Enter your details to get started with TrainMate</Text>
                        </View>

                        {/* Form Section */}
                        <View style={styles.form}>
                            <View style={styles.row}>
                                <View style={{ flex: 1 }}>
                                    <InputText
                                        placeholder="First Name"
                                        value={firstName}
                                        onChangeText={setFirstName}
                                    />
                                </View>
                                <View style={{ width: 10 }} />
                                <View style={{ flex: 1 }}>
                                    <InputText
                                        placeholder="Last Name"
                                        value={lastName}
                                        onChangeText={setLastName}
                                    />
                                </View>
                            </View>

                            <InputText
                                placeholder="Email Address"
                                value={email}
                                keyboardType="email-address"
                                onChangeText={setEmail}
                            />
                            
                            <InputText
                                placeholder="Mobile Number"
                                value={mobNo}
                                keyboardType="phone-pad"
                                onChangeText={setMobNo}
                            />

                            {/* Gender Toggle: Segmented Slider Style */}
                            <View style={styles.genderWrapper}>
                                <Text style={styles.label}>Gender</Text>
                                <View style={styles.segmentedControl}>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        style={[styles.segmentItem, gender === 'male' && styles.segmentActive]}
                                        onPress={() => setGender('male')}
                                    >
                                        <Text style={[styles.segmentText, gender === 'male' && styles.segmentTextActive]}>Male</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        style={[styles.segmentItem, gender === 'female' && styles.segmentActive]}
                                        onPress={() => setGender('female')}
                                    >
                                        <Text style={[styles.segmentText, gender === 'female' && styles.segmentTextActive]}>Female</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <InputText
                                placeholder="Password"
                                value={password}
                                secureTextEntry={true}
                                onChangeText={setPassword}
                            />
                            
                            <InputText
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                secureTextEntry={true}
                                onChangeText={setConfirmPassword}
                            />
                        </View>

                        {/* Footer Buttons: Premium Black with Orange Highlight */}
                        <View style={styles.footer}>
                            <TouchableOpacity 
                                style={styles.registerBtn} 
                                onPress={handleRegister}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.registerBtnText}>Registration</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => navigation.navigate("LoginScreen")}
                                style={styles.loginLink}
                            >
                                <Text style={styles.loginText}>
                                    Already have an account? <Text style={styles.loginTextBold}>Log in</Text>
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContainer: {
        paddingHorizontal: 24,
        paddingTop: 30,
        paddingBottom: 40,
    },
    header: {
        marginBottom: 35,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#000000',
        letterSpacing: -1,
    },
    brandUnderline: {
        width: 45,
        height: 5,
        backgroundColor: '#FF8C00', // Premium Orange accent
        marginTop: 8,
        borderRadius: 2,
    },
    subtitle: {
        fontSize: 16,
        color: '#545454',
        marginTop: 15,
        lineHeight: 22,
    },
    form: {
        gap: 12,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    genderWrapper: {
        marginTop: 10,
        marginBottom: 5,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: '#A0A0A0',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 10,
        marginLeft: 2,
    },
    segmentedControl: {
        flexDirection: 'row',
        backgroundColor: '#F1F1F1',
        padding: 4,
        borderRadius: 14,
        height: 54,
    },
    segmentItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 11,
    },
    segmentActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    segmentText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#545454',
    },
    segmentTextActive: {
        color: '#000000',
    },
    footer: {
        marginTop: 40,
    },
    registerBtn: {
        backgroundColor: '#000000',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    registerBtnText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '600',
    },
    loginLink: {
        marginTop: 25,
        alignItems: 'center',
        padding: 10,
    },
    loginText: {
        color: '#545454',
        fontSize: 15,
    },
    loginTextBold: {
        color: '#FF8C00', // Orange used to highlight the action
        fontWeight: '700',
    },
});