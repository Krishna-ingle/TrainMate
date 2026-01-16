import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { ArrowRightLeft } from 'lucide-react-native';
import colors from '../Assets/colors';

import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../Redux/store';
import { swapTravelInfo } from '../Redux/slices/travelInfoSlice';

const DURATION = 220;

type Props = {
  onSwapped?: () => void;
};

export default function SourceDestinationCardView({ onSwapped }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const travelInfo = useSelector((state: RootState) => state.travelInfo);

  const progress = useSharedValue(0);
  const [rowWidth, setRowWidth] = React.useState(0);

  const gap = 12;
  const iconSize = 28;
  const sideWidth = rowWidth > 0 ? (rowWidth - iconSize - gap * 2) / 2 : 0;
  const slide = sideWidth + iconSize + gap * 2;

  const leftStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(progress.value * slide, { duration: DURATION }) }],
  }));

  const rightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(-progress.value * slide, { duration: DURATION }) }],
  }));

  // This runs ONLY once (after animation)
  const doSwapRedux = () => {
    dispatch(swapTravelInfo());
    onSwapped?.();
  };

  const onPressSwap = () => {
    if (!rowWidth) return;

    progress.value = withTiming(1, { duration: DURATION }, (finished) => {
      if (finished) {
        runOnJS(doSwapRedux)();
        progress.value = withTiming(0, { duration: DURATION });
      }
    });
  };

  return (
    <Pressable onPress={onPressSwap} style={styles.cardContainer}>
      <View
        style={[styles.cardRow, { gap }]}
        onLayout={(e) => setRowWidth(e.nativeEvent.layout.width)}
      >
        <Animated.View style={[{ flex: 1 }, leftStyle]}>
          <Text style={styles.stationText} numberOfLines={1}>
            {travelInfo.soureceStation ?? 'not define'} ({travelInfo.soureceCode ?? 'no'})
          </Text>
        </Animated.View>

        <ArrowRightLeft size={iconSize} color="#E06E21" />

        <Animated.View style={[{ flex: 1, alignItems: 'flex-end' }, rightStyle]}>
          <Text style={styles.stationText} numberOfLines={1}>
            {travelInfo.destinationStation ?? 'not define'} ({travelInfo.destinationCode ?? 'no'})
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    height: 48,
    backgroundColor: colors.white,
    width: '90%',
    alignSelf: 'center',
    borderRadius: 15,
    justifyContent: 'center',
    elevation: 3,
    position: 'absolute',
    top: 20,
    zIndex: 10,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 10,
    backgroundColor: colors.white,
  },
  stationText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.subHeading,
    maxWidth: '40%',
  },
});
