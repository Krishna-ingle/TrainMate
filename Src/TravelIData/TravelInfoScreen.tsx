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
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import DateTimePicker from '@react-native-community/datetimepicker';
import { setTravelInfo } from '../Redux/slices/travelInfoSlice';
import { setUserData } from '../Redux/slices/userInfoSlice';
import stationsData from "../Assets/Data/stations.json";
import { saveTravelDataApi } from './TravellingDataApi';
import { useTheme } from '../Context/ThemeContext';

const stations = stationsData.features.map((f: any) => {
  const props = f.properties || {};
  const coords = f.geometry?.coordinates || [];
  return {
    id: props.code || props.name,
    name: props.name || '',
    code: props.code || '',
    lat: coords[1] || null,
    lon: coords[0] || null,
    display: props.code ? `${props.name} (${props.code})` : props.name,
    searchKey: `${props.name} ${props.code}`.toLowerCase(),
  };
});

export const TravelInfoScreen: React.FC = () => {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation() as any;
  const dispatch = useDispatch();

  const [sourceStation, setSourceStation] = useState('');
  const [destinationStation, setDestinationStation] = useState('');
  const [sourceSuggestions, setSourceSuggestions] = useState<any[]>([]);
  const [destinationSuggestions, setDestinationSuggestions] = useState<any[]>([]);
  const [selectedSourceStation, setSelectedSourceStation] = useState<any | null>(null);
  const [selectedDestinationStation, setSelectedDestinationStation] = useState<any | null>(null);

  const [profession, setProfession] = useState<'student' | 'employee' | 'other' | null>(null);
  const [customProfession, setCustomProfession] = useState('');
  const [workLocation, setWorkLocation] = useState('');

  const [showPicker, setShowPicker] = useState<'source' | 'destination' | null>(null);
  const [sourceTimeDate, setSourceTimeDate] = useState(new Date());
  const [destTimeDate, setDestTimeDate] = useState(new Date());
  const [sourceTimeStr, setSourceTimeStr] = useState(''); 
  const [destTimeStr, setDestTimeStr] = useState('');  
  const [isLoading, setIsLoading] = useState(false);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const handleSelectSource = (station: any) => {
    setSourceStation(station.display);
    setSelectedSourceStation(station);
    setSourceSuggestions([]);
    Keyboard.dismiss();
  };

  const handleSelectDestination = (station: any) => {
    setDestinationStation(station.display);
    setSelectedDestinationStation(station);
    setDestinationSuggestions([]);
    Keyboard.dismiss();
  };

  const onTimeChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || (showPicker === 'source' ? sourceTimeDate : destTimeDate);
    if (Platform.OS === 'android') setShowPicker(null);

    if (showPicker === 'source') {
      setSourceTimeDate(currentDate);
      setSourceTimeStr(formatTime(currentDate));
    } else if (showPicker === 'destination') {
      setDestTimeDate(currentDate);
      setDestTimeStr(formatTime(currentDate));
    }
  };


const handleSave = async () => {
  if (!selectedSourceStation || !selectedDestinationStation) {
    Alert.alert("Missing Info", "Please select both source and destination stations.");
    return;
  }
  if (!sourceTimeStr || !destTimeStr) {
    Alert.alert("Missing Info", "Please select your travel timings.");
    return;
  }
  if (!profession) {
    Alert.alert("Missing Info", "Please select your profession.");
    return;
  }
  if (!workLocation.trim()) {
    Alert.alert("Missing Info", "Please enter your office or college name.");
    return;
  }

  setIsLoading(true);
  try {
    const travelPayload = {
      src_lat: selectedSourceStation.lat,
      src_long: selectedSourceStation.lon,
      dest_lat: selectedDestinationStation.lat,
      dest_long: selectedDestinationStation.lon,
      office_name: workLocation.trim(),
      start_time: sourceTimeDate.toISOString(),
      end_time: destTimeDate.toISOString(),
      source_name: selectedSourceStation.name, // FIXED KEY
      dest_name: selectedDestinationStation.name,
    };

    const result = await saveTravelDataApi(travelPayload);
    
    if (result.status) {
      dispatch(setTravelInfo({
        soureceStation: result.data.source_name,
        sourceLat: result.data.src_lat,
        soureceLon: result.data.src_long,
        destinationStation: result.data.dest_name,
        destinationLat: result.data.dest_lat,
        destinationLon: result.data.dest_long,
        sourceTime: result.data.start_time,
        destinationTime: result.data.end_time,
        officeName: result.data.office_name,
      }));

      if (result.data.email) {
          dispatch(setUserData({
            first_name: result.data.first_name,
            last_name: result.data.last_name,
            email: result.data.email,
            mob_no: result.data.mob_no,
            gender: result.data.gender,
            user_id: result.data.user_id,
          }));
      }

      navigation.reset({
        index: 0,
        routes: [{ name: 'BottomTabs' }],
      });
    } else {
        Alert.alert("Error", result.comments || "Failed to save travel data.");
    }
  } catch (error: any) {
    console.error("SAVE ERROR:", error);
    Alert.alert("Error", "Could not save your travel details. Please try again.");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            
            <View style={styles.header}>
              <Text style={[styles.title, { color: theme.text }]}>Travel Details</Text>
              <View style={[styles.orangeBar, { backgroundColor: theme.primary }]} />
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Let's set your daily commuting schedule.</Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>Route</Text>
              
              <View style={styles.inputWrapper}>
                <Text style={styles.fieldLabel}>From</Text>
                <TextInput
                  style={[styles.minimalInput, { color: theme.text, borderBottomColor: theme.border }]}
                  placeholder="Starting Station"
                  placeholderTextColor={isDark ? '#555' : '#AAA'}
                  value={sourceStation}
                  onChangeText={(text) => {
                    setSourceStation(text);
                    const matches = stations.filter(s => s.searchKey.includes(text.toLowerCase())).slice(0, 5);
                    setSourceSuggestions(text ? matches : []);
                  }}
                />
                {sourceSuggestions.map(s => (
                  <Pressable key={s.id} onPress={() => handleSelectSource(s)} style={[styles.suggestionItem, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.suggestionText, { color: theme.text }]}>{s.display}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.fieldLabel}>To</Text>
                <TextInput 
                  style={[styles.minimalInput, { color: theme.text, borderBottomColor: theme.border }]} 
                  placeholder="Destination Station" 
                  placeholderTextColor={isDark ? '#555' : '#AAA'}
                  value={destinationStation} 
                  onChangeText={(text) => {
                    setDestinationStation(text);
                    const matches = stations.filter(s => s.searchKey.includes(text.toLowerCase())).slice(0, 5);
                    setDestinationSuggestions(text ? matches : []);
                  }}
                />
                {destinationSuggestions.map(s => (
                  <Pressable key={s.id} onPress={() => handleSelectDestination(s)} style={[styles.suggestionItem, { borderBottomColor: theme.border }]}>
                    <Text style={[styles.suggestionText, { color: theme.text }]}>{s.display}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.row}>
                <Pressable style={[styles.timePickerBtn, { borderBottomColor: theme.border }]} onPress={() => setShowPicker('source')}>
                  <Text style={styles.fieldLabel}>Departure</Text>
                  <Text style={[styles.timeText, { color: theme.text }, !sourceTimeStr && {color: theme.textSecondary}]}>
                    {sourceTimeStr || "Select Time"}
                  </Text>
                </Pressable>

                <View style={{ width: 20 }} />

                <Pressable style={[styles.timePickerBtn, { borderBottomColor: theme.border }]} onPress={() => setShowPicker('destination')}>
                  <Text style={styles.fieldLabel}>Arrival</Text>
                  <Text style={[styles.timeText, { color: theme.text }, !destTimeStr && {color: theme.textSecondary}]}>
                    {destTimeStr || "Select Time"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.text }]}>Personal Info</Text>
              <View style={[styles.segmentedControl, { backgroundColor: isDark ? theme.surface : '#F3F3F3' }]}>
                {['student', 'employee', 'other'].map((item) => (
                  <Pressable 
                    key={item} 
                    onPress={() => setProfession(item as any)} 
                    style={[styles.segmentItem, profession === item && [styles.segmentActive, { backgroundColor: isDark ? theme.primary : '#FFFFFF' }]]}
                  >
                    <Text style={[styles.segmentText, { color: profession === item ? (isDark ? '#FFF' : '#000') : theme.textSecondary }]}>
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {profession === 'other' && (
                <View style={[styles.inputWrapper, { marginTop: 20 }]}>
                  <Text style={styles.fieldLabel}>Specify Profession</Text>
                  <TextInput 
                    style={[styles.minimalInput, { color: theme.text, borderBottomColor: theme.border }]} 
                    placeholder="Architect, Doctor, etc." 
                    placeholderTextColor={isDark ? '#555' : '#AAA'}
                    value={customProfession} 
                    onChangeText={setCustomProfession} 
                    autoFocus
                  />
                </View>
              )}

              <View style={[styles.inputWrapper, { marginTop: 20 }]}>
                <Text style={styles.fieldLabel}>Office / College Name</Text>
                <TextInput 
                    style={[styles.minimalInput, { color: theme.text, borderBottomColor: theme.border }]} 
                    placeholder="Location Name" 
                    placeholderTextColor={isDark ? '#555' : '#AAA'}
                    value={workLocation} 
                    onChangeText={setWorkLocation}
                />
              </View>
            </View>

            {showPicker && (
              <DateTimePicker
                value={showPicker === 'source' ? sourceTimeDate : destTimeDate}
                mode="time"
                is24Hour={false}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onTimeChange}
              />
            )}

            <Pressable 
                onPress={handleSave} 
                style={[styles.primaryButton, { backgroundColor: isDark ? theme.primary : '#000' }]}
                disabled={isLoading}
            >
              {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" />
              ) : (
                  <Text style={styles.primaryButtonText}>Save and Continue</Text>
              )}
            </Pressable>

          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: { paddingHorizontal: 25, paddingTop: 30, paddingBottom: 40 },
  header: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '700' },
  orangeBar: { width: 40, height: 4, marginTop: 8, borderRadius: 2 },
  subtitle: { fontSize: 15, marginTop: 12 },
  section: { marginBottom: 30 },
  sectionLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 20 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#AAA', textTransform: 'uppercase', marginBottom: 4 },
  inputWrapper: { marginBottom: 20 },
  minimalInput: { fontSize: 16, borderBottomWidth: 1, paddingVertical: 10, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  timePickerBtn: { flex: 1, borderBottomWidth: 1, paddingVertical: 10 },
  timeText: { fontSize: 16, fontWeight: '600' },
  segmentedControl: { flexDirection: 'row', padding: 4, borderRadius: 12 },
  segmentItem: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  segmentActive: { elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  segmentText: { fontSize: 14, fontWeight: '500' },
  suggestionItem: { padding: 15, borderBottomWidth: 1 },
  suggestionText: { fontSize: 14 },
  primaryButton: { paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 30, height: 60, justifyContent: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

export default TravelInfoScreen;