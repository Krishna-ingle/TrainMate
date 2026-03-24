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
import { useTheme } from '../Context/ThemeContext';

export default function SourceDestinationCardView({ onSwapped }: { onSwapped?: () => void }) {
  const { theme, isDark } = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const travelInfo = useSelector((state: RootState) => state.travelInfo);
  const progress = useSharedValue(0);

  const handleDataSwap = () => {
    dispatch(swapTravelInfo());
    if (onSwapped) {
      onSwapped();
    }
  };

  const onPressSwap = () => {
    progress.value = withTiming(1, { duration: 250 }, (finished) => {
      if (finished) {
        runOnJS(handleDataSwap)();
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
    <Pressable onPress={onPressSwap} style={[
      styles.cardContainer, 
      { backgroundColor: isDark ? 'rgba(20, 20, 20, 0.9)' : theme.surface, borderColor: theme.border, borderWidth: isDark ? 1 : 0 }
    ]}>
      <View style={styles.cardRow}>
        <Animated.View style={[styles.stationBox, leftStyle]}>
          <Text style={[styles.stationText, { color: theme.text }]} numberOfLines={1}>
            {travelInfo.soureceStation || 'Select Source'}
          </Text>
        </Animated.View>

        <ArrowRightLeft size={22} color={theme.primary} />

        <Animated.View style={[styles.stationBox, { alignItems: 'flex-end' }, rightStyle]}>
          <Text style={[styles.stationText, { color: theme.text }]} numberOfLines={1}>
            {travelInfo.destinationStation || 'Select Destination'}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    alignSelf: 'center',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stationBox: { 
    flex: 1,
  },
  stationText: { 
    fontSize: 17, 
    fontWeight: '800', 
    letterSpacing: -0.5,
  },
});