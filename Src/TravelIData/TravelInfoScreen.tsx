import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Platform,
  Pressable,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../Navigation/NavigationType';
// redux
import { useDispatch} from 'react-redux';
import { setTravelInfo } from '../Redux/slices/travelInfoSlice';
// Station data
import stationsData from "../Assets/Data/stations.json"


const dispatch = useDispatch();
type Station = {
  id: string;
  name: string;
  code: string;
  lat: number | null;
  lon: number | null;
  display: string;
  searchKey: string;
}

const stations: Station[] = stationsData.features.map((f:any) => {
  const props = f.properties || {};
  const coords = f.geometry?.coordinates || [];
  const lon = typeof coords[0] === 'number' ? coords[0] : null;
  const lat = typeof coords[1] === 'number' ? coords[1] : null;
  
  const name = props.name || '';
  const code = props.code || '';

  return {
    id: code || name,
    name,
    code,
    lat,
    lon,
    display: code ? `${name} (${code})` : name,
    searchKey: `${name} ${code}`.toLowerCase(),
  };
});


type TravelInfoNavProp = NativeStackNavigationProp<
  RootStackParamList,
  'TravelInfoScreen'
>;

const colors = {
  background: '#FFF9F3',
  cardBackground: '#FFFFFF',
  primary: '#FF8A3D',      // main orange
  primaryDark: '#E06E21',
  accent: '#FFA95E',
  textDark: '#1F1300',
  textMuted: '#8A7A6A',
  border: '#F1E0D0',
};

export const TravelInfoScreen: React.FC = () => {
  
  const navigation = useNavigation() as any;

  const [sourceStation, setSourceStation] = useState('');
  const [destinationStation, setDestinationStation] = useState('');

  const [sourceSuggestions, setSourceSuggestions] = useState<Station[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<Station[]>([]);

  const [selectedSourceStation, setSelectedSourceStation] = useState<Station | null>(null);
  const [selectedDestinationStation, setSelectedDestinationStation] = useState<Station | null>(null);



  const [sourceTime, setSourceTime] = useState('');
  const [destinationTime, setDestinationTime] = useState('');
  const [profession, setProfession] = useState<'student' | 'employee' |'other'| null>(
    null,
  );
  const [workLocation, setWorkLocation] = useState('');

const handleSourceChange = (text: string) => {
    setSourceStation(text);
    setSelectedSourceStation(null);

    const query = text.trim().toLocaleLowerCase();
    if(!query){
      setSourceSuggestions([]);
      return;
    }
    const matches = stations.filter(s  => 
      s.searchKey.includes(query))
      .slice(0, 15);
      setSourceSuggestions(matches);
};

const handleDestinationChange = (text: string) => {
  setDestinationStation(text);
  setSelectedDestinationStation(null);

  const query = text.trim().toLowerCase();
  if (!query) {
    setDestinationSuggestions([]);
    return;
  }

  const matches = stations
    .filter(s => s.searchKey.includes(query))
    .slice(0, 15);

  setDestinationSuggestions(matches);
};


const handleSelectSource = (station: Station) => {
  setSourceStation(station.display);
  setSelectedSourceStation(station);
  setSourceSuggestions([]);
};

const handleSelectDestination = (station: Station) => {
  setDestinationStation(station.display);
  setSelectedDestinationStation(station);
  setDestinationSuggestions([]);
};





  const handleSave = () => {
  console.log({
    sourceStation: selectedSourceStation?.name,
    sourceCode: selectedSourceStation?.code,
    sourceLat: selectedSourceStation?.lat,
    sourceLon: selectedSourceStation?.lon,
    destinationStation: selectedDestinationStation?.name,
    destinationCode: selectedDestinationStation?.code,
    destinationLat: selectedDestinationStation?.lat,
    destinationLon: selectedDestinationStation?.lon,
    sourceTime,
    destinationTime,
    profession,
    workLocation,
  });

  dispatch(setTravelInfo({
    soureceStation: selectedSourceStation?.name || null,
    soureceCode: selectedSourceStation?.code || null,
    sourceLat: selectedSourceStation?.lat || null,
    soureceLon: selectedSourceStation?.lon|| null,

    destinationStation: selectedDestinationStation?.name || null,
    destinationCode: selectedDestinationStation?.code || null,
    destinationLat: selectedDestinationStation?.lat || null,
    destinationLon: selectedDestinationStation?.lon || null,

    sourceTime: sourceTime || null,
    destinationTime: destinationTime || null,
    profession: profession || null,
    workLocation: workLocation || null,
  }))
  
  navigation.navigate('MainTabs');
};


  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Daily Travel Info</Text>
              <Text style={styles.subtitle}>
                Help traiMate understand your regular commute so it can show
                accurate co‑traveller details.
              </Text>
            </View>

            {/* Route card */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Route details</Text>

              {/* Source */}
              <View style={styles.row}>
                {/* Source */}
                <View style={styles.column}>
  <Text style={styles.inputLabel}>Source station</Text>
  <TextInput
    style={styles.input}
    placeholder="e.g. Pune Junction"
    placeholderTextColor={colors.textMuted}
    value={sourceStation}
    onChangeText={handleSourceChange}
  />

  {sourceSuggestions.length > 0 && (
    <View style={styles.suggestionContainer}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {sourceSuggestions.map(station => (
          <Pressable
            key={station.id}
            onPress={() => handleSelectSource(station)}
            style={styles.suggestionItem}
          >
            <Text style={styles.suggestionText}>{station.display}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )}
                </View>

                <View style={styles.column}>
                  <Text style={styles.inputLabel}>Departure time</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="numeric"
                    value={sourceTime}
                    onChangeText={setSourceTime}
                  />
                </View>
              </View>

              {/* Destination */}
              <View style={styles.row}>
                <View style={styles.column}>
  <Text style={styles.inputLabel}>Destination station</Text>
  <TextInput
    style={styles.input}
    placeholder="e.g. Mumbai CSMT"
    placeholderTextColor={colors.textMuted}
    value={destinationStation}
    onChangeText={handleDestinationChange}
  />

  {destinationSuggestions.length > 0 && (
    <View style={styles.suggestionContainer}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {destinationSuggestions.map(station => (
          <Pressable
            key={station.id}
            onPress={() => handleSelectDestination(station)}
            style={styles.suggestionItem}
          >
            <Text style={styles.suggestionText}>{station.display}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  )}
                </View>

                <View style={styles.column}>
                  <Text style={styles.inputLabel}>Arrival time</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    placeholderTextColor={colors.textMuted}
                    keyboardType="numeric"
                    value={destinationTime}
                    onChangeText={setDestinationTime}
                  />
                </View>
              </View>
            </View>

            {/* Profession card */}
            <View style={styles.card}>
              <Text style={styles.sectionLabel}>Who do we commute for?</Text>
              <Text style={styles.helperText}>
                Choose your current role so traiMate can personalise suggestions.
              </Text>

              <View style={styles.professionRow}>
                <Pressable
                  onPress={() => setProfession('student')}
                  style={[
                    styles.chip,
                    profession === 'student' && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      profession === 'student' && styles.chipTextSelected,
                    ]}
                  >
                    Student
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setProfession('employee')}
                  style={[
                    styles.chip,
                    profession === 'employee' && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      profession === 'employee' && styles.chipTextSelected,
                    ]}
                  >
                    Employee
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setProfession('employee')}
                  style={[
                    styles.chip,
                    profession === 'other' && styles.chipSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      profession === 'other' && styles.chipTextSelected,
                    ]}
                  >
                    Other
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.inputLabel, { marginTop: 16 }]}>
                Office / college location
              </Text>
              <TextInput
                style={[styles.input, styles.multilineInput]}
                placeholder="e.g. Infosys Phase 2, Hinjewadi / Modern College, Shivajinagar"
                placeholderTextColor={colors.textMuted}
                value={workLocation}
                onChangeText={setWorkLocation}
                multiline
              />
            </View>

            {/* CTA button */}
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
            >
              <Text style={styles.primaryButtonText}>Save & Continue</Text>
            </Pressable>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  header: {
    marginTop: 8,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textDark,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 16,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
  },
  helperText: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  column: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textMuted,
    marginBottom: 4,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    fontSize: 15,
    color: colors.textDark,
    backgroundColor: '#FFFFFF',
  },
  multilineInput: {
    height: 70,
    textAlignVertical: 'top',
  },
  professionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  chip: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primaryDark,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textMuted,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  primaryButton: {
    marginTop: 24,
    marginBottom: 8,
    height: 50,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  suggestionContainer: {
  marginTop: 4,
  borderRadius: 8,
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: '#FFF',
  maxHeight: 160,
  overflow: 'hidden',
},
suggestionItem: {
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderBottomWidth: 1,
  borderBottomColor: colors.border,
},
suggestionText: {
  fontSize: 14,
  color: colors.textDark,
},

});

export default TravelInfoScreen;
