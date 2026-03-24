import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, StatusBar, Dimensions, Text, TouchableOpacity, Platform, Modal, ActivityIndicator, Animated, PanResponder, PermissionsAndroid, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Menu, Bell, MapPin, CheckCircle, XCircle, Moon, Sun } from 'lucide-react-native';
import Geolocation from 'react-native-geolocation-service';
import colors from '../Assets/colors';
import type { RootState } from '../Redux/store';
import SourceDestinationCardView from './sourceDestinationCardView';
import { Fragment } from './fragmentScreen';
import NotificationService from '../Services/NotificationService';
import { TrackingService } from '../Services/TrackingService';
import { useTheme } from '../Context/ThemeContext';
import StationService from '../Services/StationService';
import { fetchChatFriends, fetchStationFriends } from '../Redux/slices/chatSlice';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Haversine distance in metres between two GPS coords
const haversineDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const MapViewComponent = ({ needUpdate, setNeedUpdate, onWebViewReady }: any) => {
  const webRef = useRef<WebView>(null);
  const { theme, isDark } = useTheme();
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  const stationFriends = useSelector((s: any) => s.chat.stationFriends || []);
  
  const [srcCoords, setSrcCoords] = useState<{lat: number, lon: number} | null>(null);
  const [destCoords, setDestCoords] = useState<{lat: number, lon: number} | null>(null);

  useEffect(() => {
    let sLat = travelInfo.sourceLat;
    let sLon = travelInfo.soureceLon;
    
    if (!sLat || !sLon) {
      const resolved = StationService.getStationCoordinates(travelInfo.soureceStation);
      if (resolved) {
        sLat = resolved.lat;
        sLon = resolved.lon;
      }
    }
    setSrcCoords(sLat && sLon ? { lat: sLat, lon: sLon } : null);

    let dLat = travelInfo.destinationLat;
    let dLon = travelInfo.destinationLon;
    if (!dLat || !dLon) {
      const resolved = StationService.getStationCoordinates(travelInfo.destinationStation);
      if (resolved) {
        dLat = resolved.lat;
        dLon = resolved.lon;
      }
    }
    setDestCoords(dLat && dLon ? { lat: dLat, lon: dLon } : null);
  }, [travelInfo]);

  const friendMarkers = stationFriends.map((f: any) => {
    let lat = srcCoords?.lat;
    let lon = srcCoords?.lon;

    if (!lat || !lon) return null;
    if (f.source_name) {
       const coords = StationService.getStationCoordinates(f.source_name);
       if (coords) {
         lat = coords.lat;
         lon = coords.lon;
       }
    }
    return {
      name: (f.first_name?.charAt(0) || '') + (f.last_name?.charAt(0) || ''),
      lat,
      lon,
      oLat: (Math.random() - 0.5) * 0.0002,
      oLon: (Math.random() - 0.5) * 0.0002
    };
  }).filter((m: any) => m !== null);

  useEffect(() => {
    if (webRef.current) {
      webRef.current.injectJavaScript(`window.updateFriends(${JSON.stringify(friendMarkers)}); true;`);
    }
  }, [friendMarkers]);

  const mapTileLayer = isDark 
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const script = `
    var stationLat = ${srcCoords?.lat || 'null'}, stationLon = ${srcCoords?.lon || 'null'};
    var destLat = ${destCoords?.lat || 'null'}, destLon = ${destCoords?.lon || 'null'};
    var userLat = null, userLon = null;

    var map = L.map('map', { zoomControl: false, attributionControl: false });
    
    // Default view if no stations
    if (stationLat && stationLon) {
      map.setView([stationLat, stationLon], 14);
    } else {
      map.setView([20.5937, 78.9629], 5);
    }

    L.tileLayer('${mapTileLayer}').addTo(map);

    var srcIcon = L.divIcon({ 
      className: 'src-marker', 
      html: "<div style='display:flex; flex-direction:column; align-items:center;'><div style='background-color:#27AE60; width:18px; height:18px; border-radius:50%; border:3px solid ${isDark ? '#000' : '#fff'}; box-shadow: 0 0 10px rgba(0,0,0,0.3);'></div><div style='background:#27AE60; color:white; font-size:9px; padding:1px 4px; border-radius:4px; margin-top:2px; font-weight:bold; white-space:nowrap;'>SOURCE</div></div>", 
      iconSize: [60, 40], iconAnchor: [30, 9] 
    });

    var destIcon = L.divIcon({ 
      className: 'dest-marker', 
      html: "<div style='display:flex; flex-direction:column; align-items:center;'><div style='background-color:#2980B9; width:18px; height:18px; border-radius:50%; border:3px solid ${isDark ? '#000' : '#fff'}; box-shadow: 0 0 10px rgba(0,0,0,0.3);'></div><div style='background:#2980B9; color:white; font-size:9px; padding:1px 4px; border-radius:4px; margin-top:2px; font-weight:bold; white-space:nowrap;'>DEST</div></div>", 
      iconSize: [60, 40], iconAnchor: [30, 9] 
    });

    var srcMarker = null;
    var destMarker = null;
    var circleZone = null;
    var userMarker = null;
    var friendsLayer = L.layerGroup().addTo(map);

    function fitAll() {
      var pts = [];
      if (stationLat && stationLon) pts.push([stationLat, stationLon]);
      if (destLat && destLon) pts.push([destLat, destLon]);
      if (userLat && userLon) pts.push([userLat, userLon]);
      
      if (pts.length > 1) {
        map.fitBounds(pts, { padding: [50, 50], maxZoom: 15 });
      } else if (pts.length === 1) {
        map.setView(pts[0], 14);
      }
    }

    // Initial Marker setup
    if (stationLat && stationLon) {
      srcMarker = L.marker([stationLat, stationLon], { icon: srcIcon }).addTo(map);
      circleZone = L.circle([stationLat, stationLon], {
        color: '#27AE60',
        fillColor: '#27AE60',
        fillOpacity: 0.1,
        radius: 1000,
        weight: 1
      }).addTo(map);
    }
    if (destLat && destLon) {
      destMarker = L.marker([destLat, destLon], { icon: destIcon }).addTo(map);
    }
    
    if (stationLat || destLat) {
      fitAll();
    }

    window.updateFriends = function(friendsArray) {
      friendsLayer.clearLayers();
      friendsArray.forEach(f => {
        var icon = L.divIcon({ 
          className: 'friend-marker', 
          html: \`<div style="width:34px; height:34px; border-radius:17px; background:#FFB300; border:2px solid ${isDark ? '#000' : '#fff'}; display:flex; align-items:center; justify-content:center; color:white; font-weight:900; font-size:11px; box-shadow: 0 4px 10px rgba(0,0,0,0.25);">\${f.name}</div>\`, 
          iconSize: [34, 34], iconAnchor: [17, 17] 
        });
        L.marker([f.lat + (f.oLat || 0), f.lon + (f.oLon || 0)], { icon: icon }).addTo(friendsLayer);
      });
    };

    window.updateStation = function(lat, lon) {
      if (!lat || !lon) return;
      stationLat = lat; stationLon = lon;
      if (!srcMarker) {
        srcMarker = L.marker([lat, lon], { icon: srcIcon }).addTo(map);
      } else {
        srcMarker.setLatLng([lat, lon]);
      }
      if (!circleZone) {
        circleZone = L.circle([lat, lon], { color: '#27AE60', fillColor: '#27AE60', fillOpacity: 0.1, radius: 1000, weight: 1 }).addTo(map);
      } else {
        circleZone.setLatLng([lat, lon]);
      }
      fitAll();
    };

    window.updateDestination = function(lat, lon) {
      if (!lat || !lon) return;
      destLat = lat; destLon = lon;
      if (destMarker) {
        destMarker.setLatLng([lat, lon]);
      } else {
        destMarker = L.marker([lat, lon], { icon: destIcon }).addTo(map);
      }
      fitAll();
    };

    window.updateUserLocation = function(lat, lon) {
      if (!lat || !lon) return;
      userLat = lat; userLon = lon;
      var userIcon = L.divIcon({ 
        className: '', 
        html: "<div style='width:16px;height:16px;border-radius:50%;background:#007AFF;border:3px solid ${isDark ? '#000' : '#fff'};box-shadow:0 0 8px rgba(0,122,255,0.6);'></div>", 
        iconSize: [22, 22], iconAnchor: [11, 11] 
      });
      if (userMarker) {
        userMarker.setLatLng([lat, lon]);
      } else {
        userMarker = L.marker([lat, lon], { icon: userIcon }).addTo(map);
      }
    };
  `;

  useEffect(() => {
    if (webRef.current) {
      if (srcCoords) webRef.current.injectJavaScript(`window.updateStation(${srcCoords.lat}, ${srcCoords.lon}); true;`);
      if (destCoords) webRef.current.injectJavaScript(`window.updateDestination(${destCoords.lat}, ${destCoords.lon}); true;`);
    }
  }, [srcCoords, destCoords]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <WebView 
        ref={webRef} 
        source={{ html: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" /><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" /><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><style>body { margin: 0; padding: 0; background-color: ${isDark ? '#000' : '#f8f9fa'}; } #map { height: 100vh; width: 100vw; }</style></head><body><div id="map"></div><script>${script}</script></body></html>` }} 
        scrollEnabled={false} style={StyleSheet.absoluteFill} 
        onLoadEnd={() => onWebViewReady?.(webRef.current)}
      />
    </View>
  );
};

export const MainScreen = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const [needUpdate, setNeedUpdate] = useState(false);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [modalState, setModalState] = useState<'confirm' | 'success' | 'error' | 'not_at_station'>('confirm');
  const [isNotifying, setIsNotifying] = useState(false);
  const navigation = useNavigation<any>();
  const dispatch = useDispatch();
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  const unreadNotifCount = useSelector((state: RootState) => state.notifications.unreadCount);

  const snapPoints = useRef<number[]>([]);
  const snapIndex = useRef(1);
  if (snapPoints.current.length === 0) {
    const fullExpanded = 0;
    const mid = SCREEN_HEIGHT * 0.85 - SCREEN_HEIGHT * 0.45;
    const collapsed = SCREEN_HEIGHT * 0.85 - 80;
    snapPoints.current = [fullExpanded, mid, collapsed];
  }
  const currentValueRef = useRef(snapPoints.current[1]);
  const translateY = useRef(new Animated.Value(snapPoints.current[1])).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) =>
        Math.abs(gestureState.dy) > 5 && Math.abs(gestureState.dy) > Math.abs(gestureState.dx),
      onPanResponderGrant: () => {
        translateY.stopAnimation((value) => {
          currentValueRef.current = value;
          translateY.setValue(value);
        });
      },
      onPanResponderMove: (_, gestureState) => {
        const points = snapPoints.current;
        const newY = currentValueRef.current + gestureState.dy;
        const clamped = Math.max(points[0] - 20, Math.min(points[points.length - 1] + 20, newY));
        translateY.setValue(clamped);
      },
      onPanResponderRelease: (_, gestureState) => {
        const points = snapPoints.current;
        const currentIdx = snapIndex.current;
        const isFastFlick = Math.abs(gestureState.vy) > 0.3;
        const isSwipingDown = gestureState.vy > 0;
        let nextIdx = currentIdx;
        if (isFastFlick) {
          nextIdx = isSwipingDown ? Math.min(currentIdx + 1, points.length - 1) : Math.max(currentIdx - 1, 0);
        } else {
          const currentY = currentValueRef.current + gestureState.dy;
          let minDist = Infinity;
          points.forEach((pt, i) => {
            const dist = Math.abs(currentY - pt);
            if (dist < minDist) { minDist = dist; nextIdx = i; }
          });
        }
        const toValue = points[nextIdx];
        snapIndex.current = nextIdx;
        Animated.spring(translateY, { toValue, useNativeDriver: false, bounciness: 0, speed: 20 }).start(({ finished }) => {
          if (finished) currentValueRef.current = toValue;
        });
      },
    })
  ).current;

  const maxOffset = snapPoints.current[2] ?? SCREEN_HEIGHT * 0.85;
  const animatedStyle = {
    transform: [{ translateY: translateY.interpolate({ inputRange: [-20, maxOffset + 20], outputRange: [-20, maxOffset + 20], extrapolate: 'clamp' }) }]
  };

  useEffect(() => {
    dispatch(fetchChatFriends() as any);
    dispatch(fetchStationFriends() as any);
    const interval = setInterval(() => { dispatch(fetchStationFriends() as any); }, 30000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const webViewRef = useRef<WebView | null>(null);
  const hasTriggeredAlert = useRef(false);
  const lastStatusUpdateRef = useRef<number>(0);
  const watchIdRef = useRef<number | null>(null);
  const currentLocationRef = useRef<{lat: number, lon: number} | null>(null);

  useEffect(() => {
    let active = true;
    const startTracking = () => {
      watchIdRef.current = Geolocation.watchPosition(
        (position) => {
          if (!active) return;
          const { latitude, longitude } = position.coords;
          webViewRef.current?.injectJavaScript(`window.updateUserLocation(${latitude}, ${longitude}); true;`);
          currentLocationRef.current = { lat: latitude, lon: longitude };
          const { sourceLat, soureceLon, destinationLat, destinationLon } = travelInfo;
          let distSource = sourceLat && soureceLon ? haversineDistance(latitude, longitude, sourceLat, soureceLon) : Infinity;
          let distDest = destinationLat && destinationLon ? haversineDistance(latitude, longitude, destinationLat, destinationLon) : Infinity;
          if (distSource <= 100 || distDest <= 100) {
            const stationName = distSource <= 100 ? travelInfo.soureceStation : travelInfo.destinationStation;
            const stationCode = StationService.getStationCode(stationName);
            const isAtSource = distSource <= 100;
            
            if (!hasTriggeredAlert.current) {
              hasTriggeredAlert.current = true;
              setModalState('confirm');
              setShowNotifyModal(true);
            }
            const now = Date.now();
            if (now - lastStatusUpdateRef.current >= 600000) {
              lastStatusUpdateRef.current = now;
              TrackingService.updateUserStatus(stationCode || "STATION", isAtSource, latitude, longitude).catch((err: any) => {
                const apiErr = JSON.stringify(err.response?.data || err.message);
                console.log('Background status update failed:', apiErr);
              });
            }
          }
        },
        (error) => console.warn('Location error:', error.message),
        { enableHighAccuracy: true, distanceFilter: 10, interval: 5000, fastestInterval: 2000, forceLocationManager: true }
      );
    };
    const requestAndStart = async () => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
      } else {
        const auth = await Geolocation.requestAuthorization('whenInUse');
        if (auth !== 'granted') return;
      }
      startTracking();
    };
    requestAndStart();
    return () => {
      active = false;
      if (watchIdRef.current !== null) Geolocation.clearWatch(watchIdRef.current);
    };
  }, [travelInfo.sourceLat, travelInfo.soureceLon]);

  const confirmNotifyArrival = async () => {
    setIsNotifying(true);
    try {
      lastStatusUpdateRef.current = Date.now();
      const { soureceStation, destinationStation, sourceLat, soureceLon, destinationLat, destinationLon } = travelInfo;
      const { lat, lon } = currentLocationRef.current || {};
      
      let stationToNotify = destinationStation;
      let isAtSource = false;
      if (lat && lon && sourceLat && soureceLon && destinationLat && destinationLon) {
        const dS = haversineDistance(lat, lon, sourceLat, soureceLon);
        const dD = haversineDistance(lat, lon, destinationLat, destinationLon);
        if (dS < dD) {
          stationToNotify = soureceStation;
          isAtSource = true;
        } else {
          stationToNotify = destinationStation;
          isAtSource = false;
        }
      }
      const sCode = StationService.getStationCode(stationToNotify);

      await TrackingService.updateUserStatus(sCode || "STATION", isAtSource, lat, lon);
      await NotificationService.notifyStationReached();
      setModalState('success');
      setTimeout(() => setShowNotifyModal(false), 2000);
    } catch(e: any) {
      const apiErr = JSON.stringify(e.response?.data || e.message);
      console.error('Manual status update failed:', apiErr);
      setModalState('error');
      setTimeout(() => setShowNotifyModal(false), 3000);
    } finally {
      setIsNotifying(false);
    }
  };

  const renderModalContent = () => {
    const iconBg = isDark ? theme.card : (modalState === 'success' ? '#E8F5E9' : modalState === 'error' ? '#FFEBEE' : '#FFF3E0');
    const iconColor = modalState === 'success' ? '#4CAF50' : modalState === 'error' ? '#F44336' : (modalState === 'not_at_station' ? '#FF9800' : theme.primary);

    return (
      <View style={[styles.modalContent, { backgroundColor: theme.surface }]}>
        <View style={[styles.modalIconContainer, { backgroundColor: iconBg }]}>
           {modalState === 'success' ? <CheckCircle color={iconColor} size={36} /> :
            modalState === 'error' ? <XCircle color={iconColor} size={36} /> :
            <MapPin color={iconColor} size={32} />}
        </View>
        <Text style={[styles.modalTitle, { color: theme.text }]}>
          {modalState === 'success' ? 'Success!' : modalState === 'error' ? 'Error' : modalState === 'not_at_station' ? 'Not at Station' : 'Reached Station'}
        </Text>
        <Text style={[styles.modalMessage, { color: theme.textSecondary }]}>
          {modalState === 'success' ? 'Your friends have been notified of your safe arrival.' :
           modalState === 'error' ? 'Failed to send notification. Please try again.' :
           modalState === 'not_at_station' ? 'You can only send "Reached" notifications when you are within 500 meters of your source or destination station.' :
           'Do you want to notify all your friends that you have safely reached the station?'}
        </Text>

        {modalState === 'confirm' ? (
          <View style={styles.modalButtons}>
            <TouchableOpacity style={[styles.modalButton, styles.cancelButton, { backgroundColor: isDark ? '#222' : '#F3F4F6' }]} onPress={() => setShowNotifyModal(false)}>
              <Text style={[styles.cancelButtonText, { color: theme.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.modalButton, styles.confirmButton, { backgroundColor: theme.primary }]} onPress={confirmNotifyArrival}>
              {isNotifying ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={styles.confirmButtonText}>Notify</Text>}
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={[styles.modalButton, styles.confirmButton, { width: '100%', backgroundColor: modalState === 'not_at_station' ? '#FF9800' : theme.primary }]} onPress={() => setShowNotifyModal(false)}>
            <Text style={styles.confirmButtonText}>Dismiss</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar translucent backgroundColor="transparent" barStyle={theme.statusBar} />
      <MapViewComponent needUpdate={needUpdate} setNeedUpdate={setNeedUpdate} onWebViewReady={(ref: any) => { webViewRef.current = ref; }} />

      <Modal visible={showNotifyModal} transparent={true} animationType="fade" onRequestClose={() => setShowNotifyModal(false)}>
        <View style={styles.modalOverlay}>{renderModalContent()}</View>
      </Modal>

      <View style={styles.customHeader}>
        <TouchableOpacity 
          style={[styles.headerIcon, { backgroundColor: isDark ? 'rgba(30,30,30,0.9)' : 'rgba(255, 255, 255, 0.85)' }]}
          onPress={toggleTheme}
        >
           {isDark ? <Sun color={theme.primary} size={24} /> : <Moon color={theme.primary} size={24} />}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.notifyButton, { backgroundColor: theme.primary, shadowColor: theme.primary }]} onPress={() => {
          const { lat, lon } = currentLocationRef.current || {};
          const { sourceLat, soureceLon, destinationLat, destinationLon } = travelInfo;
          let dS = sourceLat && soureceLon && lat && lon ? haversineDistance(lat, lon, sourceLat, soureceLon) : Infinity;
          let dD = destinationLat && destinationLon && lat && lon ? haversineDistance(lat, lon, destinationLat, destinationLon) : Infinity;
          setModalState('confirm');
          setShowNotifyModal(true);
        }}>
          <MapPin color="#FFF" size={18} style={{ marginRight: 6 }} />
          <Text style={styles.notifyButtonText}>Reached</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.headerIcon, { backgroundColor: isDark ? 'rgba(30,30,30,0.9)' : 'rgba(255, 255, 255, 0.85)' }]} onPress={() => navigation.navigate('NotificationsScreen')}>
           <Bell color={theme.icon} size={26} />
           {unreadNotifCount > 0 && (
             <View style={styles.badge}><Text style={styles.badgeText}>{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</Text></View>
           )}
        </TouchableOpacity>
      </View>

      <View style={styles.floatingTopCard}>
        <SourceDestinationCardView onSwapped={() => setNeedUpdate(true)} />
      </View>

      <Animated.View style={[styles.bottomSheet, animatedStyle, { backgroundColor: theme.surface, borderTopColor: theme.border, borderTopWidth: isDark ? 1 : 0 }]}>
        <View {...panResponder.panHandlers} style={styles.dragArea}>
          <View style={[styles.dragHandle, { backgroundColor: isDark ? '#333' : '#E0E0E0' }]} />
          <Text style={[styles.sheetTitle, { color: theme.text }]}>Nearby Station Activity</Text>
        </View>
        <View style={styles.fragmentWrapper}><Fragment /></View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  customHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 40, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, zIndex: 30 },
  headerIcon: { padding: 8, borderRadius: 50, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  notifyButton: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 24, elevation: 4, shadowOpacity: 0.4, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  notifyButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
  badge: { position: 'absolute', right: 2, top: 2, backgroundColor: '#FF3B30', borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  floatingTopCard: { position: 'absolute', top: Platform.OS === 'ios' ? 110 : 100, left: 20, right: 20, zIndex: 20 },
  bottomSheet: { position: 'absolute', bottom: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.85, borderTopLeftRadius: 35, borderTopRightRadius: 35, paddingHorizontal: 20, elevation: 25, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 20, zIndex: 100 },
  dragArea: { width: '100%', paddingVertical: 15, backgroundColor: 'transparent' },
  dragHandle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 15 },
  sheetTitle: { fontSize: 22, fontWeight: '900', marginBottom: 5 },
  fragmentWrapper: { flex: 1 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { borderRadius: 24, padding: 24, width: '90%', alignItems: 'center', elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
  modalIconContainer: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 10 },
  modalMessage: { fontSize: 15, textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  modalButtons: { flexDirection: 'row', width: '100%', justifyContent: 'space-between' },
  modalButton: { flex: 1, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cancelButton: { marginRight: 8 },
  confirmButton: { marginLeft: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 },
  cancelButtonText: { fontSize: 16, fontWeight: '600' },
  confirmButtonText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});