import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useSelector } from 'react-redux';
import type { RootState } from '../Redux/store';
import ApiHelper from '../Services/ApiHelper'; 
import StationService from '../Services/StationService';
import { useTheme } from '../Context/ThemeContext';

const TrainCardView = ({ item, theme, isDark }: { item: any, theme: any, isDark: boolean }) => (
  <View style={[styles.card, { borderBottomColor: theme.border, backgroundColor: theme.background }]}>
    <View style={styles.trainColumn}>
      <Text style={[styles.trainName, { color: theme.text }]} numberOfLines={1}>
        {item.train_name || 'Express Train'}
      </Text>
      <Text style={[styles.trainNo, { color: theme.textSecondary }]}>#{item.train_no}</Text>
    </View>
    
    <View style={styles.timeColumn}>
      <Text style={[styles.timeText, { color: theme.text }]}>{item.departure_time || '--:--'}</Text>
    </View>

    <View style={styles.timeColumn}>
      <Text style={[styles.timeText, { color: theme.text }]}>{item.arrival_time || '--:--'}</Text>
    </View>
  </View>
);

export const TrainSuggestScreen = () => {
  const { theme, isDark } = useTheme();
  const travelInfo = useSelector((s: RootState) => s.travelInfo);
  
  const [trains, setTrains] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const srcName = travelInfo.soureceStation;
  const destName = travelInfo.destinationStation;

  useEffect(() => {
    if (!srcName || !destName) {
        setTrains([]);
        setLoading(false);
        setError(null);
        return;
    }

    const fetchTrains = async () => {
      setLoading(true);
      setError(null);
      try {
        const srcCode = StationService.getStationCode(srcName);
        const destCode = StationService.getStationCode(destName);

        if (!srcCode || !destCode) {
          setError(`Could not find codes for: ${!srcCode ? srcName : ''} ${!destCode ? destName : ''}`);
          setTrains([]);
          setLoading(false);
          return;
        }

        const response = await ApiHelper.get('/suggest_trains', {
          params: {
            src_station_code: srcCode,
            dest_station_code: destCode,
          },
        });

        if (response.data && response.data.status) {
          setTrains(response.data.trains || []);
        } else {
          setTrains([]);
          if (response.data?.comments) {
             setError(response.data.comments);
          }
        }
      } catch (e) {
        console.error('API Error:', e);
        setError('Failed to fetch train suggestions. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTrains();
  }, [srcName, destName]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="small" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Finding best trains...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: '#E74C3C' }]}>{error}</Text>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            contentContainerStyle={styles.listPadding}
            data={trains}
            keyExtractor={(item, index) => String(item.train_no || index)}
            nestedScrollEnabled={true}
            stickyHeaderIndices={[0]}
            ListHeaderComponent={
              <View style={[styles.headerRow, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
                <Text style={[styles.headerLabel, { flex: 2, color: theme.textSecondary }]}>TRAIN</Text>
                <Text style={[styles.headerLabel, { flex: 1, textAlign: 'center', color: theme.textSecondary }]}>DEP</Text>
                <Text style={[styles.headerLabel, { flex: 1, textAlign: 'center', color: theme.textSecondary }]}>ARR</Text>
              </View>
            }
            renderItem={({ item }) => <TrainCardView item={item} theme={theme} isDark={isDark} />}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.center}>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No trains found between these stations</Text>
              </View>
            }
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listPadding: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  headerLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  trainColumn: {
    flex: 2,
    justifyContent: 'center',
    paddingRight: 8,
  },
  timeColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trainName: {
    fontSize: 14,
    fontWeight: '700',
  },
  trainNo: {
    fontSize: 11,
    marginTop: 1,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 13,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
    marginHorizontal: 20,
  },
});