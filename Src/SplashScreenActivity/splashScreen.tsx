import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Where is my Train inspired colors
const colors = {
  primary: '#448CD7',     // Tufts Blue
  secondary: '#83B4E3',   // Light Blue
  dark: '#34546F',        // Police Blue
  accent: '#26374E',      // Japanese Indigo
  light: '#A0B4CA',       // Wild Blue Yonder
  white: '#FFFFFF',
};

export default function SplashScreen() {
  const navigation = useNavigation() as any;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Simple fade animation only
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Navigate after 3 seconds with reset (prevents back navigation)
    const timer = setTimeout(() => {
      navigation.reset({
        index: 0,
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <StatusBar backgroundColor={colors.primary} barStyle="light-content" />
      <View style={styles.container}>
        
        {/* Main Content */}
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
            },
          ]}
        >
          {/* Simple Train Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.trainBody}>
              <View style={styles.trainWindow} />
              <View style={styles.trainWindow} />
            </View>
            <View style={styles.trainWheels}>
              <View style={styles.wheel} />
              <View style={styles.wheel} />
              <View style={styles.wheel} />
            </View>
          </View>

          {/* App Title */}
          <Text style={styles.appTitle}>TrainMate</Text>
          
          {/* Simple Subtitle */}
          <Text style={styles.subtitle}>Smart Journey Planner</Text>
        </Animated.View>

        {/* Simple Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>v1.0.0</Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  iconContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  
  trainBody: {
    width: 90,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },
  
  trainWindow: {
    width: 18,
    height: 18,
    backgroundColor: colors.white,
    borderRadius: 4,
  },
  
  trainWheels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: 80,
    marginTop: -10,
  },
  
  wheel: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.dark,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  
  appTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 12,
    textAlign: 'center',
  },
  
  subtitle: {
    fontSize: 16,
    color: colors.light,
    fontWeight: '400',
    textAlign: 'center',
  },
  
  footer: {
    position: 'absolute',
    bottom: 50,
    alignItems: 'center',
  },
  
  footerText: {
    fontSize: 12,
    color: colors.accent,
    opacity: 0.7,
  },
});
