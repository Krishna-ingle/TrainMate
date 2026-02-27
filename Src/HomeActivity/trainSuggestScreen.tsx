import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../Redux/store';
import colors from '../Assets/colors';
import { getTrainsBetweenStations } from '../Services/getTrainData';
import { TrainFrontIcon } from 'lucide-react-native';
import { LogoutButton } from '../UIComponent/logoutBtn';

const TrainCardView = ({ item }: { item: any }) => (
  <View style={{ backgroundColor: colors.white, padding: 12, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' }}>
    <View style={{ flexDirection: 'row' }}>
      <TrainFrontIcon size={30} color={colors.primary} />
      <View style={{ marginLeft: 10 }}>
        <Text style={{ fontWeight: '700', color: colors.textPrimary }}>
          {item.train_no ?? 'Train'}
        </Text>
        <Text style={{ color: colors.subHeading }}>
          {item.depart ?? '--:--'} → {item.arrive ?? '--:--'}
        </Text>
      </View>
    </View>
  </View>
);

export const TrainSuggestScreen = () => {
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  const from = travelInfo.soureceStation;
  const to = travelInfo.destinationStation;

  const [trains, setTrains] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!from || !to) return;

    (async () => {
      setLoading(true);
      try {
        const data = await getTrainsBetweenStations(from, to);
        setTrains(data);
        console.log('Trains fetched:', data.length);
      } catch (e) {
        console.log('DB error:', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [from, to]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {loading ? <Text style={{ padding: 12 }}>Loading...</Text> : null}
      <LogoutButton/>
      <FlatList
        contentContainerStyle={{ padding: 12 }}
        data={trains}
        keyExtractor={(item, index) => String(item.train_no ?? index)}
        renderItem={({ item }) => <TrainCardView item={item} />}
        ListEmptyComponent={<Text style={{ padding: 12 }}>No trains found</Text>}
      />
    </View>
  );
};
