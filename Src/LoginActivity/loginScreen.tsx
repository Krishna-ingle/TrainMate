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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from './loginApi';
import { useDispatch } from 'react-redux';
const { width, height } = Dimensions.get('window');

const colors = {
  primary: '#000000', // Uber Black
  accent: '#FF8C00',  // Uber/Ola Blue
  textMain: '#1F1F1F',
  textSecondary: '#6B6B6B',
  border: '#EEEEEE',
  white: '#FFFFFF',
  error: '#E11900',
};

export default function LoginScreen() {
  const navigation = useNavigation() as any;
  const dispatch = useDispatch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const handleLogin = async () => {
  if (!username.trim() || !password.trim()) {
    Alert.alert('Required', 'Please enter your credentials');
    return;
  }

  setIsLoading(true);
  try {
    const payload = {
      username: username.trim(),
      password: password.trim(),
    };

    await loginApi(payload, navigation, dispatch);
  } catch (error) {
    console.log("Component login error");
  } finally {
    setIsLoading(false);
  } 
};

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Branding Section */}
        <View style={styles.headerSection}>
          <Text style={styles.brandLogo}>TrainMate</Text>
          <View style={styles.orangeBar} />
          <Text style={styles.welcomeTitle}>Move with safety</Text>
          <Text style={styles.welcomeSubtitle}>Enter your details to ride or track.</Text>
        </View>

        {/* Input Section */}
        <View style={styles.formSection}>
          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Email or Mobile Number</Text>
            <TextInput
              style={styles.input}
              placeholder="name@email.com"
              placeholderTextColor="#AFAFAF"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="enter password"
              placeholderTextColor="#AFAFAF"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            onPress={() => Alert.alert('Coming Soon')}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Action Section */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.mainButton, isLoading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Processing...' : 'Login'}
            </Text>
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={styles.noAccountText}>New to TrainMate? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("RegistrationScreen")}>
              <Text style={styles.signupLink}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  
  orangeBar: { width: 40, height: 4, backgroundColor: '#FF8C00', marginTop: 4, borderRadius: 2, marginBottom: 16 },
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingBottom: 40,
  },
  headerSection: {
    marginTop: height * 0.08,
    marginBottom: 40,
  },
  brandLogo: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.primary,
    letterSpacing: -1,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '500',
    color: colors.textMain,
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  formSection: {
    flex: 1,
  },
  inputWrapper: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMain,
    marginBottom: 8,
  },
  input: {
    height: 54,
    backgroundColor: '#F3F3F3',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.textMain,
    borderWidth: 1,
    borderColor: '#F3F3F3',
  },
  forgotBtn: {
    marginTop: -8,
  },
  forgotText: {
    color: colors.accent,
    fontWeight: '500',
    fontSize: 14,
  },
  footer: {
    marginTop: 20,
  },
  mainButton: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  noAccountText: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  signupLink: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '600',
  },
});