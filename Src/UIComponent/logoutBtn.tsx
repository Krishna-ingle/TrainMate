import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Add this
import { TokenStorage } from '../Services/TokenService';

export const LogoutButton = () => {
  const navigation = useNavigation(); // Get navigation here

  const handleLogoutPress = () => {
    Alert.alert(
      "Sign Out",
      "Are you sure you want to log out of TrainMate?",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Log Out", 
          style: "destructive", 
          // Pass the navigation we got from useNavigation
          onPress: () => TokenStorage.clearAllAndLogout(navigation) 
        }
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handleLogoutPress}>
      <Text style={styles.text}>Logout</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#FF3B30', // Standard iOS/Android "Danger" Red
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    margin: 20
  },
  text: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16
  }
});