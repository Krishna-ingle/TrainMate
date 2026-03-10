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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import DateTimePicker from '@react-native-community/datetimepicker';
import { setTravelInfo } from '../Redux/slices/travelInfoSlice';
import { setUserData } from '../Redux/slices/userInfoSlice';
import stationsData from "../Assets/Data/stations.json";
import { saveTravelDataApi } from './TravellingDataApi';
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
    Alert.alert("Missing Info", "Please select both stations.");
    return;
  }

  const travelPayload = {
    src_lat: selectedSourceStation.lat,
    src_long: selectedSourceStation.lon,
    dest_lat: selectedDestinationStation.lat,
    dest_long: selectedDestinationStation.lon,
    office_name: workLocation || "Not Specified",
    start_time: sourceTimeDate.toISOString(),
    end_time: destTimeDate.toISOString(),
    src_name: selectedSourceStation.name,
    dest_name: selectedDestinationStation.name,
  };

  console.log("Prepared Payload:", JSON.stringify(travelPayload, null, 2));




  try {
    const result = await saveTravelDataApi(travelPayload);
    
    // VERIFICATION CONSOLE
    console.log("RAW API RESPONSE:", JSON.stringify(result.data, null, 2));

    if (result.status) {
      // ⚠️ FIX: Mapping result.data keys to Slice keys
      dispatch(setTravelInfo({
        soureceStation: result.data.source_name, // Fixed key
        sourceLat: result.data.src_lat,
        soureceLon: result.data.src_long,        // Use src_long from API
        destinationStation: result.data.dest_name, // Fixed key
        destinationLat: result.data.dest_lat,
        destinationLon: result.data.dest_long,
        sourceTime: result.data.start_time,
        destinationTime: result.data.end_time,
        officeName: result.data.office_name,
      }));

      // Update User Info
      dispatch(setUserData({
        first_name: result.data.first_name,
        last_name: result.data.last_name,
        email: result.data.email,
        mob_no: result.data.mob_no,
        gender: result.data.gender,
        user_id: result.data.user_id,
      }));

      navigation.reset({
        index: 0,
        routes: [{ name: 'BottomTabs' }],
      });
    }
  } catch (error: any) {
    console.error("SAVE ERROR:", error);
    Alert.alert("Error", "Failed to save travel data.");
  }
};


const handleCheckPayload = () => {
  const payLoad = { 
    srcName : selectedSourceStation?.name || "N/A",
    destName : selectedDestinationStation?.name || "N/A",
  }

  Alert.alert("Payload Check", JSON.stringify(payLoad, null, 2));
}

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            
            <View style={styles.header}>
              <Text style={styles.title}>Travel Details</Text>
              <View style={styles.orangeBar} />
              <Text style={styles.subtitle}>Let's set your daily commuting schedule.</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Route</Text>
              
              <View style={styles.inputWrapper}>
                <Text style={styles.fieldLabel}>From</Text>
                <TextInput
                  style={styles.minimalInput}
                  placeholder="Starting Station"
                  value={sourceStation}
                  onChangeText={(text) => {
                    setSourceStation(text);
                    const matches = stations.filter(s => s.searchKey.includes(text.toLowerCase())).slice(0, 5);
                    setSourceSuggestions(text ? matches : []);
                  }}
                />
                {sourceSuggestions.map(s => (
                  <Pressable key={s.id} onPress={() => handleSelectSource(s)} style={styles.suggestionItem}>
                    <Text style={styles.suggestionText}>{s.display}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.fieldLabel}>To</Text>
                <TextInput 
                  style={styles.minimalInput} 
                  placeholder="Destination Station" 
                  value={destinationStation} 
                  onChangeText={(text) => {
                    setDestinationStation(text);
                    const matches = stations.filter(s => s.searchKey.includes(text.toLowerCase())).slice(0, 5);
                    setDestinationSuggestions(text ? matches : []);
                  }}
                />
                {destinationSuggestions.map(s => (
                  <Pressable key={s.id} onPress={() => handleSelectDestination(s)} style={styles.suggestionItem}>
                    <Text style={styles.suggestionText}>{s.display}</Text>
                  </Pressable>
                ))}
              </View>

              <View style={styles.row}>
                <Pressable style={styles.timePickerBtn} onPress={() => setShowPicker('source')}>
                  <Text style={styles.fieldLabel}>Departure</Text>
                  <Text style={[styles.timeText, !sourceTimeStr && {color: '#999'}]}>
                    {sourceTimeStr || "Select Time"}
                  </Text>
                </Pressable>

                <View style={{ width: 20 }} />

                <Pressable style={styles.timePickerBtn} onPress={() => setShowPicker('destination')}>
                  <Text style={styles.fieldLabel}>Arrival</Text>
                  <Text style={[styles.timeText, !destTimeStr && {color: '#999'}]}>
                    {destTimeStr || "Select Time"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Personal Info</Text>
              <View style={styles.segmentedControl}>
                {['student', 'employee', 'other'].map((item) => (
                  <Pressable key={item} onPress={() => setProfession(item as any)} style={[styles.segmentItem, profession === item && styles.segmentActive]}>
                    <Text style={[styles.segmentText, profession === item && styles.segmentTextActive]}>{item.charAt(0).toUpperCase() + item.slice(1)}</Text>
                  </Pressable>
                ))}
              </View>

              {profession === 'other' && (
                <View style={[styles.inputWrapper, { marginTop: 20 }]}>
                  <Text style={styles.fieldLabel}>Specify Profession</Text>
                  <TextInput style={styles.minimalInput} placeholder="Architect, Doctor, etc." value={customProfession} onChangeText={setCustomProfession} autoFocus/>
                </View>
              )}

              <View style={[styles.inputWrapper, { marginTop: 20 }]}>
                <Text style={styles.fieldLabel}>Office / College Name</Text>
                <TextInput style={styles.minimalInput} placeholder="Location Name" value={workLocation} onChangeText={setWorkLocation}/>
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

            <Pressable onPress={handleSave} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>Save and Continue</Text>
            </Pressable>


             <Pressable onPress={handleCheckPayload} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>check</Text>
            </Pressable>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { paddingHorizontal: 25, paddingTop: 30, paddingBottom: 40 },
  header: { marginBottom: 30 },
  title: { fontSize: 28, fontWeight: '700', color: '#000' },
  orangeBar: { width: 40, height: 4, backgroundColor: '#FF8C00', marginTop: 8, borderRadius: 2 },
  subtitle: { fontSize: 15, color: '#666', marginTop: 12 },
  section: { marginBottom: 30 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: '#000', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 20 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#AAA', textTransform: 'uppercase', marginBottom: 4 },
  inputWrapper: { marginBottom: 20 },
  minimalInput: { fontSize: 16, color: '#000', borderBottomWidth: 1, borderBottomColor: '#EEE', paddingVertical: 10, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  timePickerBtn: { flex: 1, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingVertical: 10 },
  timeText: { fontSize: 16, fontWeight: '600', color: '#000' },
  segmentedControl: { flexDirection: 'row', backgroundColor: '#F3F3F3', padding: 4, borderRadius: 12 },
  segmentItem: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  segmentActive: { backgroundColor: '#FFFFFF', elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  segmentText: { fontSize: 14, color: '#666', fontWeight: '500' },
  segmentTextActive: { color: '#000', fontWeight: '700' },
  suggestionItem: { padding: 15, borderBottomWidth: 1, borderBottomColor: '#F5F5F5' },
  suggestionText: { fontSize: 14, color: '#333' },
  primaryButton: { backgroundColor: '#000', paddingVertical: 18, borderRadius: 12, alignItems: 'center', marginTop: 30 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

export default TravelInfoScreen;