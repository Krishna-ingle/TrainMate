import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, StatusBar, Dimensions, Text, TouchableOpacity, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSelector } from 'react-redux';
import { Menu, Bell } from 'lucide-react-native';
import type { RootState } from '../Redux/store';
import SourceDestinationCardView from './sourceDestinationCardView';
import { Fragment } from './fragmentScreen';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const MapViewComponent = ({ needUpdate, setNeedUpdate }: any) => {
  const webRef = useRef<WebView>(null);
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  const mapTileLayer = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  const script = `
    var stationLat = ${travelInfo.sourceLat || 20.5937};
    var stationLon = ${travelInfo.soureceLon || 78.9629};
    var map = L.map('map', { zoomControl: false, attributionControl: false }).setView([stationLat, stationLon], 16);
    L.tileLayer('${mapTileLayer}').addTo(map);
    var circleZone = L.circle([stationLat, stationLon], { color: '#FF8C00', fillColor: '#FFA500', fillOpacity: 0.15, radius: 250, weight: 1 }).addTo(map);
    var stationIcon = L.divIcon({ className: 'station-marker', html: "<div style='background-color:#000; width:14px; height:14px; border-radius:50%; border:3px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.3);'></div>", iconSize: [20, 20], iconAnchor: [10, 10] });
    var mainMarker = L.marker([stationLat, stationLon], { icon: stationIcon }).addTo(map);
    var friendsLayer = L.layerGroup().addTo(map);
    function addFriendMarkers(lat, lon) {
      friendsLayer.clearLayers();
      const friends = [{ name: 'AJ', oLat: 0.0006, oLon: 0.0008 }, { name: 'RK', oLat: -0.0004, oLon: -0.0009 }, { name: 'SK', oLat: 0.0003, oLon: -0.0005 }];
      friends.forEach(f => {
        var icon = L.divIcon({ className: 'friend-marker', html: \`<div style="width:34px; height:34px; border-radius:17px; background:#FFB300; border:2px solid white; display:flex; align-items:center; justify-content:center; color:white; font-weight:900; font-size:11px; box-shadow: 0 4px 10px rgba(0,0,0,0.25);">\${f.name}</div>\`, iconSize: [34, 34], iconAnchor: [17, 17] });
        L.marker([lat + f.oLat, lon + f.oLon], { icon: icon }).addTo(friendsLayer);
      });
    }
    addFriendMarkers(stationLat, stationLon);
    window.updateStation = function(lat, lon) {
      if (!lat || !lon) return;
      map.flyTo([lat, lon], 16, { duration: 1.2 });
      mainMarker.setLatLng([lat, lon]);
      circleZone.setLatLng([lat, lon]);
      addFriendMarkers(lat, lon);
    };
  `;

  useEffect(() => {
    if (needUpdate && webRef.current) {
      webRef.current.injectJavaScript(`window.updateStation(${travelInfo.sourceLat}, ${travelInfo.soureceLon}); true;`);
      setNeedUpdate(false);
    }
  }, [needUpdate, travelInfo, setNeedUpdate]);

  return (
    <View style={StyleSheet.absoluteFill}>
      <WebView 
        ref={webRef} 
        source={{ html: `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" /><link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" /><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><style>body { margin: 0; padding: 0; background-color: #f8f9fa; } #map { height: 100vh; width: 100vw; }</style></head><body><div id="map"></div><script>${script}</script></body></html>` }} 
        scrollEnabled={false} style={StyleSheet.absoluteFill} 
        onLoadEnd={() => webRef.current?.injectJavaScript(`window.updateStation(${travelInfo.sourceLat}, ${travelInfo.soureceLon}); true;`)}
      />
    </View>
  );
};

export const MainScreen = () => {
  const [needUpdate, setNeedUpdate] = useState(false);

  return (
    <View style={styles.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <MapViewComponent needUpdate={needUpdate} setNeedUpdate={setNeedUpdate} />

      <View style={styles.customHeader}>
        <TouchableOpacity style={styles.headerIcon}><Menu color="#000" size={28} /></TouchableOpacity>
        <TouchableOpacity style={styles.headerIcon}><Bell color="#000" size={26} /></TouchableOpacity>
      </View>

      <View style={styles.floatingTopCard}>
        <SourceDestinationCardView onSwapped={() => setNeedUpdate(true)} />
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.dragHandle} />
        <Text style={styles.sheetTitle}>Nearby Station Activity</Text>
        
        {/* Fragment wrapper with flex:1 to allow Tab Navigator to show */}
        <View style={styles.fragmentWrapper}>
          <Fragment /> 
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  customHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 40, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, zIndex: 30 },
  headerIcon: { padding: 5 },
  floatingTopCard: { position: 'absolute', top: Platform.OS === 'ios' ? 110 : 100, left: 20, right: 20, zIndex: 20 },
  bottomSheet: { position: 'absolute', bottom: 0, width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.45, backgroundColor: '#fff', borderTopLeftRadius: 35, borderTopRightRadius: 35, paddingHorizontal: 20, elevation: 25, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 20 },
  dragHandle: { width: 40, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginVertical: 15 },
  sheetTitle: { fontSize: 22, fontWeight: '900', color: '#000', marginBottom: 10 },
  fragmentWrapper: { flex: 1 }, 
});