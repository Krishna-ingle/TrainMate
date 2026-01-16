// import React, { useEffect, useState, useRef } from 'react';
// import { View, Text, StyleSheet, PermissionsAndroid, Platform } from 'react-native';
// import MapView, { Marker } from 'react-native-maps';

// type Friend = {
//   id: string;
//   name: string;
//   lat: number;
//   lon: number;
//   isOnline: boolean;
// };

// const friends: Friend[] = [
//   { id: '1', name: 'Akash', lat: 18.5204, lon: 73.8567, isOnline: true },  // Pune
//   { id: '2', name: 'Neha',  lat: 19.0760, lon: 72.8777, isOnline: false }, // Mumbai
// ];

// const targetLocation = {
//   latitude: 20.854558,
//   longitude: 77.752093,
//   radius: 100,
// };

// const initialRegion = {
//   latitude: 18.5204,
//   longitude: 73.8567,
//   latitudeDelta: 2,
//   longitudeDelta: 2,
// };

// export default function HomeScreen() {
//   const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
//   const [isUserPresent, setIsUserPresent] = useState(false);
//   const presenceCounter = useRef(0);

//   const radiusWithTolerance = targetLocation.radius + 10;

//   const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
//     const R = 6371e3; // Earth's radius in meters
//     const φ1 = (lat1 * Math.PI) / 180;
//     const φ2 = (lat2 * Math.PI) / 180;
//     const Δφ = ((lat2 - lat1) * Math.PI) / 180;
//     const Δλ = ((lon2 - lon1) * Math.PI) / 180;

//     const a =
//       Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
//       Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
//     const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

//     return R * c;
//   };

//   const checkUserPresence = (userLat: number, userLon: number) => {
//     const distance = calculateDistance(userLat, userLon, targetLocation.latitude, targetLocation.longitude);
//     const threshold = 3;

//     console.log(`Distance from target: ${distance.toFixed(1)}m`);

//     if (distance <= radiusWithTolerance) {
//       presenceCounter.current = Math.min(presenceCounter.current + 1, threshold);
//     } else {
//       presenceCounter.current = Math.max(presenceCounter.current - 1, 0);
//     }

//     if (presenceCounter.current >= threshold) {
//       if (!isUserPresent) setIsUserPresent(true);
//       console.log('✅ User is PRESENT at target location');
//     } else {
//       if (isUserPresent) setIsUserPresent(false);
//       console.log('❌ User is NOT present at target location');
//     }
//   };

//   const getCurrentLocation = () => {
//     // Use built-in geolocation (no extra library needed)
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const { latitude, longitude } = position.coords;
//         console.log(`Current Location: ${latitude}, ${longitude}`);
//         setCurrentLocation({ latitude, longitude });
//         checkUserPresence(latitude, longitude);
//       },
//       (error) => {
//         console.log('Location Error:', error.message);
//       },
//       { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
//     );
//   };

//   useEffect(() => {
//     let interval: any;

//     const requestPermission = async () => {
//       if (Platform.OS === 'android') {
//         try {
//           const granted = await PermissionsAndroid.request(
//             PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
//             {
//               title: 'Location Permission',
//               message: 'TrainMate needs access to your location',
//               buttonNeutral: 'Ask Me Later',
//               buttonNegative: 'Cancel',
//               buttonPositive: 'OK',
//             },
//           );
//           if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
//             console.log('Permission denied');
//             return;
//           }
//         } catch (err) {
//           console.warn(err);
//           return;
//         }
//       }

//       getCurrentLocation();
//       interval = setInterval(getCurrentLocation, 10000);
//     };

//     requestPermission();

//     return () => {
//       if (interval) clearInterval(interval);
//     };
//   }, []);

//   return (
//     <View style={styles.root}>
//       <View style={styles.mapContainer}>
//         <MapView style={styles.map} initialRegion={initialRegion}>
//           {friends.map((friend) => (
//             <Marker
//               key={friend.id}
//               coordinate={{ latitude: friend.lat, longitude: friend.lon }}
//               pinColor={friend.isOnline ? 'green' : 'gray'}
//               title={friend.name}
//               description={friend.isOnline ? 'Available' : 'Offline'}
//             />
//           ))}
//           {currentLocation && (
//             <Marker
//               coordinate={currentLocation}
//               pinColor="blue"
//               title="You"
//               description={isUserPresent ? 'At target area' : 'Away from target'}
//             />
//           )}
//         </MapView>
//       </View>

//       <View style={styles.infoContainer}>
//         <Text style={styles.title}>TrainMate Location Tracker</Text>

//         <Text style={styles.label}>📍 Current Location:</Text>
//         {currentLocation ? (
//           <>
//             <Text>Lat: {currentLocation.latitude.toFixed(6)}</Text>
//             <Text>Lon: {currentLocation.longitude.toFixed(6)}</Text>
//           </>
//         ) : (
//           <Text>Getting location...</Text>
//         )}

//         <Text style={[styles.label, { marginTop: 12 }]}>🎯 Target Location:</Text>
//         <Text>Lat: {targetLocation.latitude}</Text>
//         <Text>Lon: {targetLocation.longitude}</Text>
//         <Text>Radius: {targetLocation.radius}m (±10m)</Text>

//         <View
//           style={[
//             styles.statusBox,
//             { backgroundColor: isUserPresent ? '#d4edda' : '#f8d7da' },
//           ]}
//         >
//           <Text
//             style={[
//               styles.statusText,
//               { color: isUserPresent ? '#155724' : '#721c24' },
//             ]}
//           >
//             {isUserPresent ? '✅ USER PRESENT' : '❌ USER NOT PRESENT'}
//           </Text>
//         </View>

//         <Text style={styles.footer}>Updates every 10 seconds</Text>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   root: { flex: 1 },
//   mapContainer: { height: 280, width: '100%' },
//   map: { flex: 1 },
//   infoContainer: { flex: 1, padding: 16 },
//   title: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
//   label: { marginTop: 8, fontSize: 16 },
//   statusBox: {
//     marginTop: 16,
//     padding: 12,
//     borderRadius: 8,
//   },
//   statusText: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   footer: {
//     marginTop: 8,
//     fontSize: 12,
//     color: 'gray',
//   },
// });


// import React, { useEffect, useState } from 'react';
// import { View, StyleSheet, Dimensions } from 'react-native';
// import MapView, { Marker } from 'react-native-maps';

// type Friend = {
//   id: string;
//   name: string;
//   lat: number;
//   lon: number;
//   isOnline: boolean;
// };

// const friends: Friend[] = [
//   { id: '1', name: 'Akash', lat: 18.5204, lon: 73.8567, isOnline: true },  // Pune
//   { id: '2', name: 'Neha',  lat: 19.0760, lon: 72.8777, isOnline: false }, // Mumbai
//   { id: '3', name: 'Rahul', lat: 28.6139, lon: 77.2090, isOnline: true },  // Delhi
// ];

// const { width, height } = Dimensions.get('window');
// const MAP_HEIGHT = height * 0.85; // 85% of screen height

// export default function HomeScreen() {
//   const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

//   const initialRegion = {
//     latitude: 18.5204,
//     longitude: 73.8567,
//     latitudeDelta: 4,
//     longitudeDelta: 4,
//   };

//   useEffect(() => {
//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const { latitude, longitude } = position.coords;
//         setCurrentLocation({ latitude, longitude });
//       },
//       (error) => console.log('Location error:', error.message),
//       { enableHighAccuracy: true, timeout: 15000 }
//     );
//   }, []);

//   const renderFriendMarker = (friend: Friend) => (
//     <Marker
//       key={friend.id}
//       coordinate={{ latitude: friend.lat, longitude: friend.lon }}
//       pinColor={friend.isOnline ? 'green' : '#ccc'}
//       title={friend.name}
//       description={friend.isOnline ? 'Online' : 'Offline'}
//     />
//   );

//   return (
//     <View style={styles.container}>
//       <MapView
//         style={styles.map}
//         initialRegion={initialRegion}
//         showsUserLocation={true}
//         showsMyLocationButton={true}
//         followsUserLocation={false}
//       >
//         {/* Friends markers */}
//         {friends.map(renderFriendMarker)}
        
//         {/* Your location marker */}
//         {currentLocation && (
//           <Marker
//             coordinate={currentLocation}
//             pinColor="blue"
//             title="You"
//             description="Your location"
//           />
//         )}
//       </MapView>
      
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   map: {
//     flex: 1,
//     width: width,
//     height: MAP_HEIGHT,
//   },
//   statusBar: {
//     height: height * 0.15,
//     backgroundColor: 'rgba(255,255,255,0.95)',
//     padding: 16,
//     justifyContent: 'center',
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: -2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 10,
//     elevation: 5,
//   },
//   statusText: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: '#333',
//     marginBottom: 4,
//   },
//   friendsCount: {
//     fontSize: 14,
//     color: '#666',
//   },
// });



// scrept code 


//   var stationLat = ${station.lat};
//     var stationLon = ${station.lon};
//     var stationName = "${station.name}";
//     var stationCode = "${station.code}";
//     var onlineFriends = ${onlineFriends};

//     var map = L.map('map',{zoomControl: false}).setView([stationLat, stationLon], 15);

//     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//       maxZoom: 19,
//     }).addTo(map);
//     // friend point code
//     fuction randomPointRadius(centerLat, centerLon, radiusInMeters) {
//       var y0 = centerLat;
//       var x0 = centerLon;
//       var rd = radiusInMeters/111300;

//       var u = Math.random();
//       var v = Math.random();
//       var w = rd * Math.sqrt(u);
//       var t = 2 * Math.PI * v;

//       var x = w * Math.cos(t);
//       var y = w * Math.sin(t);

//       var xp = x/Math.cos(y0 * (Math.PI/180));
//       return [y + y0, xp + x0];
//     }

//     var p = randomPointRadius(stationLat, stationLon, 30);
//     L.marker([lat,lng]).addTo(map);

//     var orangeIcon = L.icon({
//       iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
//       shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
//       iconSize: [25, 41],
//       iconAnchor: [12, 41],
//       popupAnchor: [1, 30],
//       shadowSize: [41, 41]
//     });

//     var marker = L.marker([stationLat, stationLon], { icon: orangeIcon }).addTo(map);

//     var popupHtml =
//       '<div>' +
//         '<div style="font-size:14px;font-weight:700;color:#E06E21;margin-bottom:4px;">' +
//           stationName + ' (' + stationCode + ')' +
//         '</div>' +
//         '<div style="font-size:12px;color:#8A7A6A;margin-bottom:2px;">TrainMate station view</div>' +
//         '<div style="font-size:12px;color:#1F1300;">Friends present: <strong>' + onlineFriends + '</strong></div>' +
//       '</div>';

//     marker.bindPopup(popupHtml).openPopup();


//     var Radius = 300;
//     var friendCircle = L.layerGroup().addTo(map);
//     L.circle([stationLat, stationLon], {
//     radius: Radius,
//     color: '#FFA500',
//     fillColor: '#FFA500',
//     fillOpacity: 0.12,
//     weight: 2
//     }).addTo(map);
//   `;
