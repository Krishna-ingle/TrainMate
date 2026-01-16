import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';

interface FirstCardProps {
  fullName: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  onChange: (field: string, value: string) => void;
}

const colors = {
  primary: '#448CD7',
  lightGray: '#F5F7FA',
  dark: '#34546F',
};

export default function FirstCard({
  fullName,
  mobile,
  password,
  confirmPassword,
  onChange,
}: FirstCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        value={fullName}
        onChangeText={text => onChange('fullName', text)}
      />

      <Text style={styles.label}>Mobile Number</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your mobile number"
        value={mobile}
        keyboardType="phone-pad"
        onChangeText={text => onChange('mobile', text)}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter password"
        secureTextEntry
        value={password}
        onChangeText={text => onChange('password', text)}
      />

      <Text style={styles.label}>Confirm Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Confirm password"
        secureTextEntry
        value={confirmPassword}
        onChangeText={text => onChange('confirmPassword', text)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#ffffff",
    padding: 20,
    borderRadius: 12,
    width: '90%',
    elevation: 5,
  },
  label: {
    fontWeight: '600',
    color: colors.dark,
    marginTop: 15,
    marginBottom: 6,
  },
  input: {
    height: 50,
    borderRadius: 8,
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ccc',
  },
});
