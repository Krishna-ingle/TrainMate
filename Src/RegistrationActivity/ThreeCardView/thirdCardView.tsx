import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

const colors = {
  primary: '#448CD7',
  lightGray: '#F5F7FA',
  dark: '#34546F',
};

interface ThirdCardProps {
  workplace: string;
  time: string;
  onChange: (field: string, value: string) => void;
}

export default function ThirdCard({ workplace, time, onChange }: ThirdCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Workplace</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter workplace"
        value={workplace}
        onChangeText={text => onChange('workplace', text)}
      />

      <Text style={styles.label}>Time</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter time"
        value={time}
        onChangeText={text => onChange('time', text)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.lightGray,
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
