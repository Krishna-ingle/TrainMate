import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';

interface PendingRequest {
  id: number;
  sender_id: number;
  first_name: string;
  last_name: string;
  created_at: string;
}

export const RequestsScreen = () => {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
        console.log("Fetching pending requests...");
      const response = await ApiHelper.post('/get_pending_requests');
      // Filter out null values as per your API schema example
      console.log("Raw API Response:", response.data);
      const validRequests = (response.data.request || []).filter((r: any) => r !== null);
      setRequests(validRequests);
    } catch (error) {
      console.error("Fetch Requests Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (senderId: number) => {
    setProcessingId(senderId);
    try {
        console .log(`Accepting request from sender_id: ${senderId}`);
      const response = await ApiHelper.post('/accept_friend_request', {
        sender_id: senderId
      });
      console.log("Accept Response:", response.data);
      if (response.data.status) {
        setRequests(prev => prev.filter(req => req.sender_id !== senderId));
        Alert.alert("Success", "Friend request accepted!");
      }
    } catch (error) {
      Alert.alert("Error", "Could not accept request. Please try again.");
      console.error("Accept Error:", error);
    } finally {
      setProcessingId(null);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const renderItem = ({ item }: { item: PendingRequest }) => (
    <View style={styles.requestCard}>
      <View style={styles.userInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.first_name?.[0] || 'U'}</Text>
        </View>
        <View style={styles.textDetails}>
          <Text style={styles.nameText}>{item.first_name} {item.last_name}</Text>
          <Text style={styles.timeText}>Sent you a request</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.acceptButton} 
        onPress={() => handleAccept(item.sender_id)}
        disabled={processingId === item.sender_id}
      >
        {processingId === item.sender_id ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.acceptButtonText}>Accept</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Friend Requests</Text>
        <Text style={styles.headerCount}>{requests.length} Pending</Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.sender_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptySub}>No new friend requests at the moment.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#000' },
  headerCount: { fontSize: 14, color: '#888', marginTop: 4 },
  listContent: { padding: 20 },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  textDetails: { flex: 1 },
  nameText: { fontSize: 16, fontWeight: '700', color: '#000' },
  timeText: { fontSize: 13, color: '#AAA', marginTop: 2 },
  acceptButton: {
    backgroundColor: '#000', // Uber-style Black button
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  acceptButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  emptyContainer: { marginTop: 100, alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#333' },
  emptySub: { fontSize: 14, color: '#999', marginTop: 8 },
});