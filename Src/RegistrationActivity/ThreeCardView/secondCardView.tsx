import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

const colors = {
  primary: '#448CD7',
  lightGray: '#F5F7FA',
  dark: '#34546F',
};

interface SecondCardProps {
  source: string;
  destination: string;
  onChange: (field: string, value: string) => void;
}

export default function SecondCard({ source, destination, onChange }: SecondCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Source Location</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter source location"
        value={source}
        onChangeText={text => onChange('source', text)}
      />

      <Text style={styles.label}>Destination Location</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter destination location"
        value={destination}
        onChangeText={text => onChange('destination', text)}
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
