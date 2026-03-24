import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  Alert
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';
import { FriendService } from '../Services/FriendService';
import { useTheme } from '../Context/ThemeContext';
import ThemedModal from '../UIComponent/ThemedModal';

interface SentRequest {
  id: number;
  receiver_id: number;
  created_at: string;
  status: string;
  first_name?: string; 
  last_name?: string;
}

export const SentRequestsScreen = () => {
  const { theme, isDark } = useTheme();
  const [requests, setRequests] = useState<SentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Modal & Cancelling State
  const [modalVisible, setModalVisible] = useState(false);
  const [requestToCancel, setRequestToCancel] = useState<{id: number, receiverId: number} | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const fetchSentRequests = async () => {
    try {
      const response = await ApiHelper.post('/get_pending_sent_requests');
      if (response.data && response.data.status) {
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

  const handleCancelPress = (requestId: number, receiverId: number) => {
    setRequestToCancel({ id: requestId, receiverId });
    setModalVisible(true);
  };

  const confirmCancel = async () => {
    if (!requestToCancel) return;
    
    setModalVisible(false);
    setCancellingId(requestToCancel.id);
    
    try {
      const data = await FriendService.cancelRequest(requestToCancel.receiverId);
      
      if (data && data.status) {
        setRequests(prev => prev.filter(req => req.id !== requestToCancel.id));
        // Optional: show a small toast or just let the item disappear
      } else {
        Alert.alert("Error", data?.comments || "Could not cancel request.");
      }
    } catch (error) {
      console.error("Cancel Request Error:", error);
      Alert.alert("Error", "An error occurred while canceling the request.");
    } finally {
      setCancellingId(null);
      setRequestToCancel(null);
    }
  };

  const renderItem = ({ item }: { item: SentRequest }) => {
    const isThisCancelling = cancellingId === item.id;

    return (
      <View style={[styles.requestCard, { borderBottomColor: theme.border }]}>
        <View style={styles.userSection}>
          <View style={[styles.avatar, { backgroundColor: isDark ? theme.surface : '#F5F5F5', borderColor: theme.border }]}>
            <Text style={[styles.avatarText, { color: theme.text }]}>
              {item.first_name ? item.first_name[0] : 'U'}
            </Text>
          </View>
          <View>
            <Text style={[styles.nameText, { color: theme.text }]}>
              {item.first_name ? `${item.first_name} ${item.last_name}` : `User #${item.receiver_id}`}
            </Text>
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>Waiting for approval • {item.status}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={[
            styles.cancelBtn, 
            { backgroundColor: isDark ? '#2A2A2A' : '#F0F0F0' }, // Improved visibility for dark mode
            isThisCancelling && { opacity: 0.6 }
          ]}
          onPress={() => handleCancelPress(item.id, item.receiver_id)}
          disabled={isThisCancelling}
        >
          {isThisCancelling ? (
            <ActivityIndicator size="small" color={isDark ? theme.primary : '#000'} />
          ) : (
            <Text style={[styles.cancelBtnText, { color: isDark ? '#FF6B6B' : theme.text }]}>Cancel</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Sent Requests</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>You have {requests.length} requests pending</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => {setRefreshing(true); fetchSentRequests();}} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No Pending Invites</Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>When you send a request, it will appear here.</Text>
            </View>
          }
        />
      )}

      <ThemedModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={confirmCancel}
        title="Cancel Request"
        message="Are you sure you want to withdraw this friend request?"
        confirmText="Yes, Cancel"
        type="destructive"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15, borderBottomWidth: 1 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 4 },
  
  listContainer: { padding: 20 },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  userSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
  },
  avatarText: { fontSize: 18, fontWeight: '700' },
  nameText: { fontSize: 16, fontWeight: '700' },
  statusText: { fontSize: 12, marginTop: 2 },

  cancelBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10, // Slightly larger for better hit area
    borderRadius: 10,
    minWidth: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 13, fontWeight: '700' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 100 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySub: { fontSize: 14, marginTop: 8, textAlign: 'center', paddingHorizontal: 40 },
});