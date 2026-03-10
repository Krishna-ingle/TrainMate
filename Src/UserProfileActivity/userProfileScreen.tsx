import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../Redux/store';
import ApiHelper from '../Services/ApiHelper';

export const UserProfileScreen = ({ friendData }: { friendData?: any }) => {
  const navigation = useNavigation<any>();
  const myData = useSelector((state: RootState) => state.user.userData);
  const myTravel = useSelector((state: RootState) => state.travelInfo);

  const [counts, setCounts] = useState({ friends: 0, sent: 0, received: 0 });
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const user = friendData || myData;
  const isFriendProfile = !!friendData;

  // Function to fetch a single count safely to avoid 404/405 breaking the whole app
  const getCount = async (endpoint: string) => {
    try {
      const res = await ApiHelper.post(endpoint);
      // Check if data is in 'request' array or just the body
      const data = res.data?.request || res.data;
      return Array.isArray(data) ? data.length : 0;
    } catch (err) {
      console.warn(`Error fetching ${endpoint}:`, err);
      return 0; 
    }
  };

  const fetchSocialCounts = async () => {
    if (isFriendProfile) return;
    setLoading(true);
    
    // We fetch these individually to isolate 404 errors
    const [sentCount, receivedCount, friendsCount] = await Promise.all([
      getCount('/get_pending_sent_requests'),
      getCount('/get_pending_requests'), // Matches the endpoint used in RequestsScreen
      getCount('/myFriend'),
    ]);

    setCounts({
      sent: sentCount,
      received: receivedCount,
      friends: friendsCount,
    });
    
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
      style={styles.profileContainer}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />}
    >
      {/* HEADER SECTION - Insta Style */}
      <View style={styles.headerSection}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarTextLarge}>{user?.first_name?.[0] || 'U'}</Text>
        </View>
        <Text style={styles.userNameLarge}>{user?.first_name} {user?.last_name}</Text>
        <View style={styles.badgeContainer}>
           <Text style={styles.goldMemberText}>🏆 GOLD MEMBER</Text>
        </View>
      </View>

      {/* STATS BAR - Uber/Ola Style */}
      <View style={styles.statsBar}>
      <TouchableOpacity 
            style={[styles.statItem, styles.sideBorder]} 
            activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('FriendsScreen')}
        >
          <Text style={styles.statValue}>{isFriendProfile ? '12' : (loading ? '...' : counts.friends)}</Text>
          <Text style={styles.statLabel}>Friends</Text>
       </TouchableOpacity>
      
        
        <TouchableOpacity 
            style={[styles.statItem, styles.sideBorder]} 
            activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('RequestsScreen')}
        >
          <Text style={styles.statValue}>{isFriendProfile ? '4.9 ★' : (loading ? '...' : counts.received)}</Text>
          <Text style={styles.statLabel}>{isFriendProfile ? 'Rating' : 'Requests'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statItem} activeOpacity={0.7}
            onPress={() => !isFriendProfile && navigation.navigate('SentRequestsScreen')}>
          <Text style={styles.statValue}>{isFriendProfile ? 'Gold' : (loading ? '...' : counts.sent)}</Text>
          <Text style={styles.statLabel}>{isFriendProfile ? 'Tier' : 'Sent'}</Text>
        </TouchableOpacity>
      </View>

      {/* ROUTE INFO - Standard Map-App Style */}
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Daily Commute</Text>
        <View style={styles.routeBox}>
          <View style={styles.dotLineContainer}>
             <View style={styles.dotSource} />
             <View style={styles.verticalLine} />
             <View style={styles.dotDest} />
          </View>
          <View style={styles.routeTextColumn}>
             <Text style={styles.routeStation}>{myTravel?.soureceStation || "Source Not Set"}</Text>
             <Text style={styles.routeTime}>{myTravel?.sourceTime || "09:00 AM"}</Text>
             <View style={{height: 25}} />
             <Text style={styles.routeStation}>{myTravel?.destinationStation || "Dest Not Set"}</Text>
             <Text style={styles.routeTime}>{myTravel?.destinationTime || "06:00 PM"}</Text>
          </View>
        </View>
      </View>

      {/* ACCOUNT DETAILS */}
      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Profile Details</Text>
        <View style={styles.detailRow}>
           <Text style={styles.detailLabel}>Work/College</Text>
           <Text style={styles.detailValue}>{user?.offine_name || "N/A"}</Text>
        </View>
        <View style={styles.detailRow}>
           <Text style={styles.detailLabel}>Email</Text>
           <Text style={styles.detailValue} numberOfLines={1}>{user?.email || "N/A"}</Text>
        </View>
        {!isFriendProfile && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Mobile</Text>
            <Text style={styles.detailValue}>{user?.mob_no || "N/A"}</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  profileContainer: { flex: 1, backgroundColor: '#F8F9FA' },
  headerSection: {
    backgroundColor: '#fff',
    paddingTop: 40,
    paddingBottom: 50,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  avatarLarge: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: '#000', justifyContent: 'center', alignItems: 'center',
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 5, elevation: 8,
  },
  avatarTextLarge: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  userNameLarge: { fontSize: 24, fontWeight: '800', color: '#1A1A1A', marginTop: 15 },
  badgeContainer: {
    backgroundColor: '#FFF9E6', paddingHorizontal: 12, paddingVertical: 4,
    borderRadius: 20, marginTop: 8, borderWidth: 1, borderColor: '#FFD700'
  },
  goldMemberText: { color: '#B8860B', fontSize: 11, fontWeight: '700' },
  statsBar: {
    flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 20, marginTop: -25, 
    borderRadius: 15, paddingVertical: 18, elevation: 10, shadowColor: '#000', shadowOpacity: 0.1,
  },
  statItem: { flex: 1, alignItems: 'center' },
  sideBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#F0F0F0' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#000' },
  statLabel: { fontSize: 12, color: '#999', marginTop: 4, fontWeight: '500' },
  infoCard: { backgroundColor: '#fff', marginHorizontal: 20, marginTop: 20, borderRadius: 15, padding: 20, elevation: 2 },
  sectionTitle: { fontSize: 11, fontWeight: 'bold', color: '#BBB', marginBottom: 15, letterSpacing: 1, textTransform: 'uppercase' },
  routeBox: { flexDirection: 'row', marginTop: 5 },
  dotLineContainer: { alignItems: 'center', marginRight: 15, width: 20 },
  dotSource: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: '#000', backgroundColor: '#fff' },
  dotDest: { width: 10, height: 10, backgroundColor: '#000' },
  verticalLine: { width: 2, flex: 1, backgroundColor: '#EEE', marginVertical: 4 },
  routeTextColumn: { flex: 1 },
  routeStation: { fontSize: 16, fontWeight: '700', color: '#333' },
  routeTime: { fontSize: 13, color: '#888', marginTop: 2 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, alignItems: 'center' },
  detailLabel: { color: '#999', fontSize: 14 },
  detailValue: { color: '#333', fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right', marginLeft: 10 },
});