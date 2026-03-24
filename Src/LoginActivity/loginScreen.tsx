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
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { loginApi } from './loginApi';
import { useDispatch } from 'react-redux';
import { useTheme } from '../Context/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function LoginScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation() as any;
  const dispatch = useDispatch();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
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
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <StatusBar barStyle={theme.statusBar} backgroundColor="transparent" translucent />
      
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Branding Section */}
        <View style={styles.headerSection}>
          <Text style={[styles.brandLogo, { color: isDark ? theme.primary : theme.text }]}>TrainMate</Text>
          <View style={[styles.orangeBar, { backgroundColor: theme.primary }]} />
          <Text style={[styles.welcomeTitle, { color: theme.text }]}>Move with safety</Text>
          <Text style={[styles.welcomeSubtitle, { color: theme.textSecondary }]}>Enter your details to ride or track.</Text>
        </View>

        {/* Input Section */}
        <View style={styles.formSection}>
          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Email or Mobile Number</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? theme.surface : '#F3F3F3', 
                color: theme.text,
                borderColor: isDark ? theme.border : '#F3F3F3'
              }]}
              placeholder="name@email.com"
              placeholderTextColor={isDark ? '#666' : '#AFAFAF'}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Password</Text>
            <TextInput
              style={[styles.input, { 
                backgroundColor: isDark ? theme.surface : '#F3F3F3', 
                color: theme.text,
                borderColor: isDark ? theme.border : '#F3F3F3'
              }]}
              placeholder="enter password"
              placeholderTextColor={isDark ? '#666' : '#AFAFAF'}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            onPress={() => Alert.alert('Coming Soon')}
            style={styles.forgotBtn}
          >
            <Text style={[styles.forgotText, { color: theme.primary }]}>Forgot password?</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Action Section */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: isDark ? theme.primary : '#000' }, isLoading && styles.disabledButton]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
            ) : (
                <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.signupRow}>
            <Text style={[styles.noAccountText, { color: theme.textSecondary }]}>New to TrainMate? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("RegistrationScreen")}>
              <Text style={[styles.signupLink, { color: theme.primary }]}>Create account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    justifyContent: 'center', // Center content slightly for better look on large screens
    paddingBottom: 40,
  },
  headerSection: {
    marginTop: SCREEN_HEIGHT * 0.05,
    marginBottom: 40,
  },
  orangeBar: { width: 40, height: 4, marginTop: 4, borderRadius: 2, marginBottom: 16 },
  brandLogo: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -1,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    lineHeight: 22,
  },
  formSection: {
    width: '100%',
  },
  inputWrapper: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginLeft: 2,
  },
  input: {
    height: 56,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  forgotBtn: {
    marginTop: -8,
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontWeight: '600',
    fontSize: 14,
  },
  footer: {
    marginTop: 40,
  },
  mainButton: {
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  disabledButton: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 25,
  },
  noAccountText: {
    fontSize: 15,
  },
  signupLink: {
    fontSize: 15,
    fontWeight: '700',
  },
});