import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TokenStorage } from '../Services/TokenService';
import ApiHelper from '../Services/ApiHelper';
import NotificationService from '../Services/NotificationService';
import { useTheme } from '../Context/ThemeContext';
import ThemedModal from './ThemedModal';

export const LogoutButton = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);

  const performLogout = async () => {
    setModalVisible(false);
    try {
      await ApiHelper.post('/logout', { device_id: 'default_device' });
    } catch (error) {
      console.warn("Logout API Error:", error);
    } finally {
      NotificationService.disconnect();
      TokenStorage.clearAllAndLogout(navigation);
    }
  };

  return (
    <>
      <TouchableOpacity 
        style={[styles.button, { backgroundColor: isDark ? theme.surface : '#FF3B30' }]} 
        onPress={() => setModalVisible(true)}
      >
        <Text style={[styles.text, { color: isDark ? theme.text : '#FFF' }]}>Logout</Text>
      </TouchableOpacity>

      <ThemedModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={performLogout}
        title="Sign Out"
        message="Are you sure you want to log out of TrainMate?"
        confirmText="Log Out"
        type="destructive"
      />
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  text: {
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  }
});