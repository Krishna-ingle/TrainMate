import React, { useRef } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import colors from '../Assets/colors';
import { WebView } from 'react-native-webview';

import { Fragment } from './fragmentScreen';
import SourceDestinationCardView from './sourceDestinationCardView';

// redux
import { useSelector } from 'react-redux';
import type { RootState } from '../Redux/store';

const MapViewComponent = () => {
  const station = { lat: 20.736468, lon: 77.354825, name: 'Murtizapur Jn', code: 'MZR' };
  const onlineFriends = 5;

  const webRef = useRef<WebView>(null);
  const travelInfo = useSelector((s: RootState) => s.travelInfo);

  // IMPORTANT: used to trigger map update AFTER redux state updates
  const [needUpdate, setNeedUpdate] = React.useState(false);

  const script = `
    // 1) Station data from React Native
    var stationLat = ${station.lat};
    var stationLon = ${station.lon};
    var stationName = "${station.name}";
    var stationCode = "${station.code}";
    var onlineFriends = ${onlineFriends};

    // 2) Create map
    var map = L.map('map', { zoomControl: false }).setView([stationLat, stationLon], 18);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    // 3) Station marker (orange)
    var orangeIcon = L.icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-orange.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, 7],
      shadowSize: [41, 41]
    });

    var stationMarker = L.marker([stationLat, stationLon], { icon: orangeIcon }).addTo(map);

    function buildPopupHtml() {
      return (
        '<div>' +
          '<div style="font-size:14px;font-weight:700;color:#E06E21;margin-bottom:4px;">' +
            stationName + ' (' + stationCode + ')' +
          '</div>' +
          '<div style="font-size:12px;color:#8A7A6A;margin-bottom:2px;">TrainMate station view</div>' +
          '<div style="font-size:12px;color:#1F1300;">Friends present: <strong>' + onlineFriends + '</strong></div>' +
        '</div>'
      );
    }

    stationMarker.bindPopup(buildPopupHtml()).openPopup();

    // 4) Circle radius
    var RADIUS_M = 60;

    var stationCircle = L.circle([stationLat, stationLon], {
      radius: RADIUS_M,
      color: '#FFA500',
      fillColor: '#FFA500',
      fillOpacity: 0.25,
      weight: 3,
      opacity: 1
    }).addTo(map);

    // 5) Friend markers layer
    var friendsLayer = L.layerGroup().addTo(map);

    // 6) Random point generator within radius
    function randomPointInRadius(centerLat, centerLon, radiusMeters) {
      var y0 = centerLat;
      var x0 = centerLon;

      var rd = radiusMeters / 111300; // meters -> degrees approx
      var u = Math.random();
      var v = Math.random();

      var w = rd * Math.sqrt(u);
      var t = 2 * Math.PI * v;

      var x = w * Math.cos(t);
      var y = w * Math.sin(t);

      // fix longitude distance by latitude
      var xp = x / Math.cos(y0 * Math.PI / 180);

      return { lat: y + y0, lng: xp + x0 };
    }

    // 7) Render N random friends
    function renderRandomFriends(count) {
      friendsLayer.clearLayers();

      var names = ['Amit', 'Sakshi', 'Rohit', 'Neha', 'Om', 'Ishita', 'Tanmay', 'Priya'];

      for (var i = 0; i < count; i++) {
        var p = randomPointInRadius(stationLat, stationLon, RADIUS_M);
        var friendName = names[i % names.length];

        var icon = L.divIcon({
          className: '',
          iconSize: [40, 40],
          html:
            '<div style="' +
              'width:40px;height:40px;border-radius:20px;' +
              'background:#ffff;color:rgba(248, 147, 6, 1);font-weight:1000;' +
              'display:flex;align-items:center;justify-content:center;' +
              'border:3px solid #fff;box-shadow:0 6px 14px rgba(0, 0, 0, 0.18);' +
            '">' + friendName[0] + '</div>'
        });

        L.marker([p.lat, p.lng], { icon: icon })
          .addTo(friendsLayer)
          .bindPopup('<b>' + friendName + '</b><br/>Near ' + stationCode);
      }
    }

    renderRandomFriends(onlineFriends);

    // ======= allow React Native to update map without reload =======
    window.updateStation = function(lat, lon, name, code) {
      if (lat == null || lon == null) return;

      stationLat = lat;
      stationLon = lon;
      stationName = name || stationName;
      stationCode = code || stationCode;

      map.setView([stationLat, stationLon], 18);

      stationMarker.setLatLng([stationLat, stationLon]);
      stationMarker.bindPopup(buildPopupHtml()).openPopup();

      stationCircle.setLatLng([stationLat, stationLon]);

      // IMPORTANT: redraw friends near new station
      renderRandomFriends(onlineFriends);
    };
    // =============================================================
  `;

  const html = `
<!DOCTYPE html>
<html>
  <head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
      html, body { padding: 0; height: 100%; width:100%; background: #fcf9f7ff; }
      #map-wrapper { position: absolute; inset: 0px; overflow: hidden; }
      #map { position: absolute; inset: 0; }
    </style>
  </head>
  <body>
    <div id="map-wrapper">
      <div id="map"></div>
    </div>
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
    <script>
      ${script}
    </script>
  </body>
</html>
`;

  // After swap, run updateStation with NEW redux values
  React.useEffect(() => {
    if (!needUpdate) return;

    const js = `
      window.updateStation(
        ${travelInfo.sourceLat ?? 'null'},
        ${travelInfo.soureceLon ?? 'null'},
        ${JSON.stringify(travelInfo.soureceStation ?? '')},
        ${JSON.stringify(travelInfo.soureceCode ?? '')}
      );
      true;
    `;

    webRef.current?.injectJavaScript(js);
    setNeedUpdate(false);
  }, [needUpdate, travelInfo]);

  return (
    <View style={styles.mapWrapper}>
      <SourceDestinationCardView onSwapped={() => setNeedUpdate(true)} />
      <WebView ref={webRef} source={{ html }} style={styles.webview} />
    </View>
  );
};

export const MainScreen = () => {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />
      <View style={styles.root}>
        <MapViewComponent />
        <Fragment />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background || '#fff',
  },
  root: {
    flex: 1,
  },
  mapWrapper: {
    overflow: 'hidden',
    height: '55%',
    width: '100%',
    justifyContent: 'center',
  },
  webview: {
    flex: 1,
  },
});
