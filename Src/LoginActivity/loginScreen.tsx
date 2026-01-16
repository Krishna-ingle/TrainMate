import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  StatusBar,
  ScrollView,
  Alert,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from './loginApi';
import { loginWithMobileApi } from './loginWithMobileApi';


const { width, height } = Dimensions.get('window');

// Same color scheme
const colors = {
  primary: '#448CD7',
  secondary: '#83B4E3',
  dark: '#34546F',
  accent: '#26374E',
  light: '#A0B4CA',
  white: '#FFFFFF',
  lightGray: '#F5F7FA',
  error: '#FF6B6B',
};

export default function LoginScreen() {
  const navigation = useNavigation() as any;
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  const LoginData= {
  password: password,
  email: username
  }
  const LoginDataWithMo = {
    password: password,
    mob_no: username
  }
  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }
    
    try{
      console.log("LoginData:",LoginData);
      if(emailRegex.test(username)){
        console.log("Logging in with email");
        await loginApi(LoginData, navigation);
      }else{
        console.log("Logging in with mobile number");
        await loginWithMobileApi(LoginDataWithMo, navigation);
      }
    }catch(error){
      console.error("Login error:", error);
      Alert.alert("Login Error", "An error occurred. Please try again.");
    }
    // setIsLoading(true);
    
    // setTimeout(() => {
    //   setIsLoading(false);
    //   navigation.reset({
    //     index: 0,
    //     routes: [{ name: 'MainApp' }],
    //   });
    // }, 1500);
  };

  const handleForgotPassword = () => {
    Alert.alert('Forgot Password', 'Password reset feature coming soon!');
  };

  const handleSignUp = () => {
    navigation.navigate("RegistrationScreen");
  };

  return (
    <>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Header Section with Better Logo */}
        <View style={styles.header}>
          
          {/* Improved Train Logo */}
          <View style={styles.logoContainer}>
            <View style={styles.trainIcon}>
              {/* Train Body */}
              <View style={styles.mainBody}>
                <View style={styles.window1} />
                <View style={styles.window2} />
                <View style={styles.door} />
              </View>
              
              {/* Train Wheels */}
              <View style={styles.wheelContainer}>
                <View style={styles.wheel} />
                <View style={styles.wheel} />
                <View style={styles.wheel} />
              </View>
              
              {/* Train Front */}
              <View style={styles.trainFront} />
            </View>
          </View>
          
          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey</Text>
        </View>

        {/* Login Form */}
        <View style={styles.formContainer}>
          
          {/* Username Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter Email or Mobile Number"
              placeholderTextColor={colors.light}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Password</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Enter your password"
              placeholderTextColor={colors.light}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Forgot Password */}
          <TouchableOpacity onPress={handleForgotPassword} style={styles.forgotContainer}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.loginButtonText}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          {/* Sign Up Section */}
          <View style={styles.signupContainer}>
            <Text style={styles.signupText}>Don't have an account? </Text>
            <TouchableOpacity onPress={handleSignUp}>
              <Text style={styles.signupLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  
  header: {
    alignItems: 'center',
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 30,
  },
  
  logoContainer: {
    marginBottom: 30,
  },
  
  trainIcon: {
    width: 100,
    height: 60,
    position: 'relative',
    alignItems: 'center',
  },
  
  mainBody: {
    width: 80,
    height: 35,
    backgroundColor: colors.primary,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 2,
  },
  
  window1: {
    width: 12,
    height: 12,
    backgroundColor: colors.white,
    borderRadius: 2,
  },
  
  window2: {
    width: 12,
    height: 12,
    backgroundColor: colors.white,
    borderRadius: 2,
  },
  
  door: {
    width: 8,
    height: 20,
    backgroundColor: colors.secondary,
    borderRadius: 2,
  },
  
  trainFront: {
    position: 'absolute',
    left: -8,
    top: 5,
    width: 20,
    height: 25,
    backgroundColor: colors.accent,
    borderTopLeftRadius: 15,
    borderBottomLeftRadius: 15,
    zIndex: 1,
  },
  
  wheelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 70,
    marginTop: -8,
    zIndex: 3,
  },
  
  wheel: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.dark,
    borderWidth: 2,
    borderColor: colors.white,
  },
  
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: 16,
    color: colors.light,
    textAlign: 'center',
  },
  
  formContainer: {
    paddingHorizontal: 30,
    paddingBottom: 40,
  },
  
  inputContainer: {
    marginBottom: 20,
  },
  
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 8,
  },
  
  textInput: {
    height: 50,
    borderWidth: 1.5,
    borderColor: colors.lightGray,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.dark,
    backgroundColor: colors.white,
  },
  
  forgotContainer: {
    alignSelf: 'flex-end',
    marginBottom: 30,
  },
  
  forgotText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  
  loginButton: {
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  
  loginButtonDisabled: {
    backgroundColor: colors.light,
    shadowOpacity: 0,
    elevation: 0,
  },
  
  loginButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.white,
  },
  
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  signupText: {
    fontSize: 16,
    color: colors.light,
  },
  
  signupLink: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
});
