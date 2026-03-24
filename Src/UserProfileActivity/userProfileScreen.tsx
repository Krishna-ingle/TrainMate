import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, RefreshControl, Switch } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../Redux/store';
import ApiHelper from '../Services/ApiHelper';
import { LogoutButton } from '../UIComponent/logoutBtn';
import { useTheme } from '../Context/ThemeContext';
import { Moon, Sun } from 'lucide-react-native';

export const UserProfileScreen = ({ friendData }: { friendData?: any }) => {
  const { theme, isDark, toggleTheme } = useTheme();
  const navigation = useNavigation<any>();
  const myData = useSelector((state: RootState) => state.user.userData);
  const myTravel = useSelector((state: RootState) => state.travelInfo);

  const [counts, setCounts] = useState({ friends: 0, sent: 0, received: 0 });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const user = friendData || myData;
  const isFriendProfile = !!friendData;

  const getCount = async (endpoint: string, dataKey: string) => {
    try {
      const res = await ApiHelper.post(endpoint);
      const data = res.data?.[dataKey];
      return Array.isArray(data) ? data.filter((item: any) => item !== null).length : 0;
    } catch (err) {
      console.warn(`Error fetching ${endpoint}:`, err);
      return 0; 
    }
  };

  const fetchSocialCounts = async () => {
    if (isFriendProfile) return;
    setLoading(true);
    const [sentCount, receivedCount, friendsCount] = await Promise.all([
      getCount('/get_pending_sent_requests', 'requests'),
      getCount('/get_pending_requests', 'request'),
      getCount('/get_all_friends', 'friends'),
    ]);
    setCounts({ sent: sentCount, received: receivedCount, friends: friendsCount });
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    fetchSocialCounts();
  }, [isFriendProfile]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSocialCounts();
  };

  return (
    <ScrollView 
      showsVerticalScrollIndicator={false} 
      style={[styles.profileContainer, { backgroundColor: isDark ? theme.background : '#F8F9FA' }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      {/* HEADER SECTION */}
      <View style={[styles.headerSection, { backgroundColor: theme.surface }]}>
        <View style={[styles.avatarLarge, { backgroundColor: isDark ? theme.primary : '#000' }]}>
          <Text style={[styles.avatarTextLarge, { color: '#fff' }]}>{user?.first_name?.[0] || 'U'}</Text>
        </View>
        <Text style={[styles.userNameLarge, { color: theme.text }]}>{user?.first_name} {user?.last_name}</Text>
      </View>

      {/* STATS BAR */}
      <View style={[styles.statsBar, { backgroundColor: theme.surface, shadowColor: '#000' }]}>
      <TouchableOpacity 
            style={[styles.statItem, styles.sideBorder, { borderColor: theme.border }]} 
            activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('FriendsScreen')}
        >
          <Text style={[styles.statValue, { color: theme.text }]}>{isFriendProfile ? '12' : (loading ? '...' : counts.friends)}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Friends</Text>
       </TouchableOpacity>
      
        <TouchableOpacity 
            style={[styles.statItem, styles.sideBorder, { borderColor: theme.border }]} 
            activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('RequestsScreen')}
        >
          <Text style={[styles.statValue, { color: theme.text }]}>{isFriendProfile ? '4.9 ★' : (loading ? '...' : counts.received)}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{isFriendProfile ? 'Rating' : 'Requests'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem} activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('SentRequestsScreen')}>
          <Text style={[styles.statValue, { color: theme.text }]}>{loading && !isFriendProfile ? '...' : counts.sent}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Sent</Text>
        </TouchableOpacity>
      </View>

      {/* ACCOUNT DETAILS */}

      {/* ROUTE INFO */}
      <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Daily Commute</Text>
        <View style={styles.routeBox}>
          <View style={styles.dotLineContainer}>
             <View style={[styles.dotSource, { borderColor: theme.text, backgroundColor: theme.surface }]} />
             <View style={[styles.verticalLine, { backgroundColor: theme.border }]} />
             <View style={[styles.dotDest, { backgroundColor: theme.text }]} />
          </View>
          <View style={styles.routeTextColumn}>
             <Text style={[styles.routeStation, { color: theme.text }]}>{myTravel?.soureceStation || "Source Not Set"}</Text>
             <Text style={[styles.routeTime, { color: theme.textSecondary }]}>{myTravel?.sourceTime || "09:00 AM"}</Text>
             <View style={{height: 25}} />
             <Text style={[styles.routeStation, { color: theme.text }]}>{myTravel?.destinationStation || "Dest Not Set"}</Text>
             <Text style={[styles.routeTime, { color: theme.textSecondary }]}>{myTravel?.destinationTime || "06:00 PM"}</Text>
          </View>
        </View>
      </View>

      {/* ACCOUNT DETAILS */}
      <View style={[styles.infoCard, { backgroundColor: theme.surface }]}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>Profile Details</Text>
        <View style={styles.detailRow}>
           <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Work/College</Text>
           <Text style={[styles.detailValue, { color: theme.text }]}>
             {isFriendProfile 
               ? (user?.offine_name || user?.office_name || "N/A") 
               : (myTravel?.officeName || "N/A")}
           </Text>
        </View>
        <View style={styles.detailRow}>
           <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Email</Text>
           <Text style={[styles.detailValue, { color: theme.text }]} numberOfLines={1}>{user?.email || "N/A"}</Text>
        </View>
        {!isFriendProfile && (
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: theme.textSecondary }]}>Mobile</Text>
            <Text style={[styles.detailValue, { color: theme.text }]}>{user?.mob_no || "N/A"}</Text>
          </View>
        )}
      </View>

      {!isFriendProfile && <LogoutButton />}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  profileContainer: { flex: 1 },
  headerSection: {
    paddingTop: 60,
    paddingBottom: 50,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  avatarLarge: {
    width: 90, height: 90, borderRadius: 45,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8,
  },
  avatarTextLarge: { fontSize: 32, fontWeight: 'bold' },
  userNameLarge: { fontSize: 24, fontWeight: '800', marginTop: 15 },
  statsBar: {
    flexDirection: 'row', marginHorizontal: 20, marginTop: -25, 
    borderRadius: 15, paddingVertical: 18, elevation: 10, shadowOpacity: 0.1,
  },
  statItem: { flex: 1, alignItems: 'center' },
  sideBorder: { borderLeftWidth: 1, borderRightWidth: 1 },
  statValue: { fontSize: 18, fontWeight: 'bold' },
  statLabel: { fontSize: 12, marginTop: 4, fontWeight: '500' },
  infoCard: { marginHorizontal: 20, marginTop: 20, borderRadius: 15, padding: 20, elevation: 2 },
  sectionTitle: { fontSize: 11, fontWeight: 'bold', marginBottom: 15, letterSpacing: 1, textTransform: 'uppercase' },
  routeBox: { flexDirection: 'row', marginTop: 5 },
  dotLineContainer: { alignItems: 'center', marginRight: 15, width: 20 },
  dotSource: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  dotDest: { width: 10, height: 10 },
  verticalLine: { width: 2, flex: 1, marginVertical: 4 },
  routeTextColumn: { flex: 1 },
  routeStation: { fontSize: 16, fontWeight: '700' },
  routeTime: { fontSize: 13, marginTop: 2 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, alignItems: 'center' },
  detailLabel: { fontSize: 14 },
  detailValue: { fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right', marginLeft: 10 },
});