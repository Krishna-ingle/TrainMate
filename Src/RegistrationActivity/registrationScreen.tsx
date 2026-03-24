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
    ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import InputText from "../UIComponent/inputText";
import colors from "../Assets/colors"; 
import { RegistrationApi } from "./registrationApi";
import { useTheme } from "../Context/ThemeContext";

export const RegistrationScreen = () => {
    const { theme, isDark } = useTheme();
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
    const [isLoading, setIsLoading] = useState(false);

    const handleRegister = async () => {
        // Validation Logic
        if (!firstName.trim() || !lastName.trim()) {
            Alert.alert('Error', 'Please enter your full name');
            return;
        }
        if (!email.trim() || !email.includes('@')) {
            Alert.alert('Error', 'Please enter a valid email');
            return;
        }
        if (mobNo.trim().length < 10) {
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

        setIsLoading(true);
        try {
            const regData = {
                first_name: firstName.trim(),
                last_name: lastName.trim(),
                email: email.trim(),
                mob_no: mobNo.trim(),
                gender: gender,
                password: password
            };

            await RegistrationApi(regData, navigation);
        } catch (error) {
            console.error("Registration UI Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
            <StatusBar barStyle={theme.statusBar} />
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
                        {/* Header Section */}
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: theme.text }]}>Create account</Text>
                            <View style={[styles.brandUnderline, { backgroundColor: theme.primary }]} />
                            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Enter your details to get started with TrainMate</Text>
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
                                autoCapitalize="none"
                            />
                            
                            <InputText
                                placeholder="Mobile Number"
                                value={mobNo}
                                keyboardType="phone-pad"
                                onChangeText={setMobNo}
                                maxLength={10}
                            />

                            {/* Gender Toggle */}
                            <View style={styles.genderWrapper}>
                                <Text style={[styles.label, { color: theme.textSecondary }]}>Gender</Text>
                                <View style={[styles.segmentedControl, { backgroundColor: isDark ? theme.surface : '#F1F1F1' }]}>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        style={[styles.segmentItem, gender === 'male' && [styles.segmentActive, { backgroundColor: isDark ? theme.primary : '#FFFFFF' }]]}
                                        onPress={() => setGender('male')}
                                    >
                                        <Text style={[styles.segmentText, { color: gender === 'male' ? (isDark ? '#FFF' : '#000') : theme.textSecondary }]}>Male</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        activeOpacity={0.9}
                                        style={[styles.segmentItem, gender === 'female' && [styles.segmentActive, { backgroundColor: isDark ? theme.primary : '#FFFFFF' }]]}
                                        onPress={() => setGender('female')}
                                    >
                                        <Text style={[styles.segmentText, { color: gender === 'female' ? (isDark ? '#FFF' : '#000') : theme.textSecondary }]}>Female</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <InputText
                                placeholder="Password"
                                value={password}
                                secureTextEntry={true}
                                onChangeText={setPassword}
                                autoCapitalize="none"
                            />
                            
                            <InputText
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                secureTextEntry={true}
                                onChangeText={setConfirmPassword}
                                autoCapitalize="none"
                            />
                        </View>

                        {/* Footer Buttons */}
                        <View style={styles.footer}>
                            <TouchableOpacity 
                                style={[styles.registerBtn, { backgroundColor: isDark ? theme.primary : '#000' }]} 
                                onPress={handleRegister}
                                activeOpacity={0.8}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.registerBtnText}>Register</Text>
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity 
                                onPress={() => navigation.navigate("LoginScreen")}
                                style={styles.loginLink}
                            >
                                <Text style={[styles.loginText, { color: theme.textSecondary }]}>
                                    Already have an account? <Text style={[styles.loginTextBold, { color: theme.primary }]}>Log in</Text>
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
        letterSpacing: -1,
    },
    brandUnderline: {
        width: 45,
        height: 5,
        marginTop: 8,
        borderRadius: 2,
    },
    subtitle: {
        fontSize: 16,
        marginTop: 15,
        lineHeight: 22,
    },
    form: {
        gap: 0, // Gaps managed by InputText margin
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    genderWrapper: {
        marginTop: 10,
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: 10,
        marginLeft: 2,
    },
    segmentedControl: {
        flexDirection: 'row',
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
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    segmentText: {
        fontSize: 15,
        fontWeight: '600',
    },
    footer: {
        marginTop: 20,
    },
    registerBtn: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        height: 56,
        elevation: 3,
        shadowOpacity: 0.2,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 3 },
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
        fontSize: 15,
    },
    loginTextBold: {
        fontWeight: '700',
    },
});