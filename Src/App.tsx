import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './Redux/store'; // adjust path
import {RootNavigation} from './Navigation/RootNavigation';
import { Alert, DeviceEventEmitter } from 'react-native';
import messaging from '@react-native-firebase/messaging';

export default function App() {
  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('A new FCM message arrived in foreground!', JSON.stringify(remoteMessage));
      
      const title = (remoteMessage.notification?.title || remoteMessage.data?.title || 'New Notification') as string;
      const body = (remoteMessage.notification?.body || remoteMessage.data?.body || 'You have a new message in TrainMate') as string;
      
      DeviceEventEmitter.emit('show_notification', { title, body });
    });

    return unsubscribe;
  }, []);

  return (
    <Provider store={store}>
      <RootNavigation />
    </Provider>
  );
}
