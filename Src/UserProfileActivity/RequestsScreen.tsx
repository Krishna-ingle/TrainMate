import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  StatusBar
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';
import NotificationService from '../Services/NotificationService';
import { useTheme } from '../Context/ThemeContext';

interface PendingRequest {
  id: number;
  sender_id: number;
  first_name: string;
  last_name: string;
  created_at: string;
}

export const RequestsScreen = () => {
  const { theme, isDark } = useTheme();
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);

  const fetchRequests = async () => {
    try {
      const response = await ApiHelper.post('/get_pending_requests');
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
      const response = await ApiHelper.post('/accept_friend_request', {
        sender_id: senderId
      });
      if (response.data.status) {
        setRequests(prev => prev.filter(req => req.sender_id !== senderId));
        Alert.alert("Success", "Friend request accepted!");
        NotificationService.respondFriendRequest(senderId, 'accepted');
      }
    } catch (error) {
      Alert.alert("Error", "Could not accept request. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (senderId: number) => {
    setProcessingId(senderId);
    try {
      // Assuming the backend has a /reject_friend_request, otherwise we just notify and remove from view
      // For now, following the pattern of only notifying the server about the response
      await NotificationService.respondFriendRequest(senderId, 'rejected');
      setRequests(prev => prev.filter(req => req.sender_id !== senderId));
      Alert.alert("Done", "Request declined.");
    } catch (error) {
      console.error("Reject Error:", error);
    } finally {
      setProcessingId(null);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  const renderItem = ({ item }: { item: PendingRequest }) => (
    <View style={[styles.requestCard, { borderBottomColor: theme.border }]}>
      <View style={styles.userInfo}>
        <View style={[styles.avatar, { backgroundColor: isDark ? theme.surface : '#F0F0F0' }]}>
          <Text style={[styles.avatarText, { color: theme.text }]}>{item.first_name?.[0] || 'U'}</Text>
        </View>
        <View style={styles.textDetails}>
          <Text style={[styles.nameText, { color: theme.text }]}>{item.first_name} {item.last_name}</Text>
          <Text style={[styles.timeText, { color: theme.textSecondary }]}>Sent you a request</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={[styles.rejectButton, { borderColor: theme.border }]} 
          onPress={() => handleReject(item.sender_id)}
          disabled={processingId === item.sender_id}
        >
          <Text style={[styles.rejectButtonText, { color: theme.textSecondary }]}>Decline</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.acceptButton, { backgroundColor: theme.primary }]} 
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
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Friend Requests</Text>
        <Text style={[styles.headerCount, { color: theme.textSecondary }]}>{requests.length} Pending</Text>
      </View>

      <FlatList
        data={requests}
        keyExtractor={(item) => item.sender_id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>All caught up!</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>No new friend requests at the moment.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerCount: { fontSize: 14, marginTop: 4 },
  listContent: { padding: 20 },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { fontSize: 18, fontWeight: 'bold' },
  textDetails: { flex: 1 },
  nameText: { fontSize: 16, fontWeight: '700' },
  timeText: { fontSize: 13, marginTop: 2 },
  acceptButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
    marginLeft: 10,
  },
  acceptButtonText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
  rejectButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  rejectButtonText: { fontSize: 13, fontWeight: '600' },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyContainer: { marginTop: 100, alignItems: 'center' },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, marginTop: 8 },
});