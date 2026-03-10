import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';

interface SentRequest {
  id: number;
  receiver_id: number;
  created_at: string;
  status: string;
  // Note: If your backend returns names here, add them. 
  // If not, we use the Receiver ID as a placeholder.
  first_name?: string; 
  last_name?: string;
}

export const SentRequestsScreen = () => {
  const [requests, setRequests] = useState<SentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSentRequests = async () => {
    try {
      // Using POST as established with your 405/404 fixes
      console.log("Fetching sent requests...");
      const response = await ApiHelper.post('/get_pending_sent_requests');
        console.log("Raw API Response:", response.data);
      if (response.data && response.data.status) {
        // Filter out nulls from the API response
        const validRequests = (response.data.requests || []).filter((r: any) => r !== null);
        setRequests(validRequests);
      }
    } catch (error) {
      console.error("Fetch Sent Requests Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSentRequests();
  }, []);

  const handleCancelRequest = (id: number) => {
    Alert.alert(
      "Cancel Request",
      "Are you sure you want to withdraw this friend request?",
      [
        { text: "No", style: "cancel" },
        { 
          text: "Yes, Cancel", 
          style: "destructive",
          onPress: () => {
            // Logic to call cancel API would go here
            setRequests(prev => prev.filter(req => req.id !== id));
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: SentRequest }) => (
    <View style={styles.requestCard}>
      <View style={styles.userSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.first_name ? item.first_name[0] : 'U'}
          </Text>
        </View>
        <View>
          <Text style={styles.nameText}>
            {item.first_name ? `${item.first_name} ${item.last_name}` : `User #${item.receiver_id}`}
          </Text>
          <Text style={styles.statusText}>Waiting for approval • {item.status}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.cancelBtn}
        onPress={() => handleCancelRequest(item.id)}
      >
        <Text style={styles.cancelBtnText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header (Instagram Style) */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Sent Requests</Text>
        <Text style={styles.headerSubtitle}>You have {requests.length} requests pending</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchSentRequests();}} tintColor="#000" />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No Pending Invites</Text>
              <Text style={styles.emptySub}>When you send a request, it will appear here.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: '#F2F2F2' },
  headerTitle: { fontSize: 26, fontWeight: '800', color: '#000' },
  headerSubtitle: { fontSize: 13, color: '#999', marginTop: 4 },
  
  listContainer: { padding: 20 },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: '#fff',
  },
  userSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#EEE'
  },
  avatarText: { fontSize: 18, fontWeight: '700', color: '#333' },
  nameText: { fontSize: 16, fontWeight: '700', color: '#1A1A1A' },
  statusText: { fontSize: 12, color: '#AAA', marginTop: 2 },

  cancelBtn: {
    backgroundColor: '#F0F0F0', // Uber-style secondary button
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelBtnText: { color: '#333', fontSize: 13, fontWeight: '600' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  emptySub: { fontSize: 14, color: '#999', marginTop: 8, textAlign: 'center', paddingHorizontal: 40 },
});