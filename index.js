/**
 * @format
 */
import React from 'react';
import { AppRegistry } from 'react-native';
import { Provider } from 'react-redux';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import App from './Src/App';
import { store } from './Src/Redux/store'; // adjust path
import { name as appName } from './app.json';

const Root = () => (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <Provider store={store}>
      <App />
    </Provider>
  </GestureHandlerRootView>
);

AppRegistry.registerComponent(appName, () => Root);
