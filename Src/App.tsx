import React from 'react';
import { Provider } from 'react-redux';
import { store } from './Redux/store'; // adjust path
import {RootNavigation} from './Navigation/RootNavigation';

export default function App() {
  return (
    <Provider store={store}>
      <RootNavigation />
    </Provider>
  );
}
