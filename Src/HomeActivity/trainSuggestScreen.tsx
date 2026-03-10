import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../Redux/store';
import colors from '../Assets/colors';
import ApiHelper from '../Services/ApiHelper'; // Using your existing ApiHelper
import { TrainFrontIcon } from 'lucide-react-native';

const TrainCardView = ({ item }: { item: any }) => (
  <View style={styles.card}>
    <View style={styles.cardLeft}>
      <View style={styles.iconContainer}>
        <TrainFrontIcon size={24} color={colors.primaryDark} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.trainName} numberOfLines={1}>
          {item.train_name || 'Express Train'}
        </Text>
        <Text style={styles.trainNo}>#{item.train_no}</Text>
      </View>
    </View>
    <View style={styles.cardRight}>
      <Text style={styles.timeText}>{item.departure_time} → {item.arrival_time}</Text>
      <Text style={styles.durationText}>Daily Service</Text>
    </View>
  </View>
);

export const TrainSuggestScreen = () => {
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  const src = travelInfo.soureceStation;
  const dest = travelInfo.destinationStation;

  const [trains, setTrains] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!src || !dest) return;

    const fetchTrains = async () => {
      setLoading(true);
      try {
        // Updated to use your /suggest_trains endpoint with query params
        const response = await ApiHelper.get('/suggest_trains', {
          params: {
            src_station_code: 'BR',
            dest_station_code: "MZR",
          },
        });

        if (response.data && response.data.status) {
          setTrains(response.data.trains || []);
        }
      } catch (e) {
        console.error('API Error:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchTrains();
  }, [src, dest]);

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={colors.primaryDark} />
          <Text style={styles.loadingText}>Finding best trains...</Text>
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.listPadding}
          data={trains}
          keyExtractor={(item, index) => String(item.train_no || index)}
          renderItem={({ item }) => <TrainCardView item={item} />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No trains found between these stations</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff', // Uber/Ola clean white look
  },
  listPadding: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0', // Thin divider line
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: '#F7F8FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  trainName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  trainNo: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000',
  },
  durationText: {
    fontSize: 11,
    color: '#27AE60', // Green for positive status
    fontWeight: '600',
    marginTop: 4,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  loadingText: {
    marginTop: 10,
    color: '#999',
    fontSize: 13,
  },
  emptyText: {
    color: '#BBB',
    fontSize: 14,
    textAlign: 'center',
  },
});