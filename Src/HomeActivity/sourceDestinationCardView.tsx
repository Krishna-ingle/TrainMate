import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  runOnJS 
} from 'react-native-reanimated';
import { ArrowRightLeft } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../Redux/store';
import { swapTravelInfo } from '../Redux/slices/travelInfoSlice';

export default function SourceDestinationCardView({ onSwapped }: { onSwapped?: () => void }) {
  const dispatch = useDispatch<AppDispatch>();
  const travelInfo = useSelector((state: RootState) => state.travelInfo);
  const progress = useSharedValue(0);

  // 1. Separate JS function to handle data updates
  const handleDataSwap = () => {
    dispatch(swapTravelInfo());
    if (onSwapped) {
      onSwapped();
    }
  };

  const onPressSwap = () => {
    // 2. Start animation on the UI thread
    progress.value = withTiming(1, { duration: 250 }, (finished) => {
      if (finished) {
        // 3. SECURE BRIDGE: Call the JS function from the UI thread
        runOnJS(handleDataSwap)();

        // 4. Return names to visible state
        progress.value = withTiming(0, { duration: 250 });
      }
    });
  };

  const leftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * 60 }],
    opacity: 1 - progress.value,
  }));

  const rightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -progress.value * 60 }],
    opacity: 1 - progress.value,
  }));

  return (
    <Pressable onPress={onPressSwap} style={styles.cardContainer}>
      <View style={styles.cardRow}>
        {/* Using flex: 1 to ensure text has room to display */}
        <Animated.View style={[styles.stationBox, leftStyle]}>
          <Text style={styles.stationText} numberOfLines={1}>
            {travelInfo.soureceStation || 'Select Source'}
          </Text>
        </Animated.View>

        <ArrowRightLeft size={22} color="#E06E21" />

        <Animated.View style={[styles.stationBox, { alignItems: 'flex-end' }, rightStyle]}>
          <Text style={styles.stationText} numberOfLines={1}>
            {travelInfo.destinationStation || 'Select Destination'}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#fff',
    width: '90%',
    alignSelf: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 15,
    // Soft Uber-style shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 6,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationBox: { 
    flex: 1, // Fixes the "text not showing" issue
  },
  stationText: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#333' 
  },
});