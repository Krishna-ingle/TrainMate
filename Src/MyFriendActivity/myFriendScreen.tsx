import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  Modal, 
  SafeAreaView, 
  Pressable, 
  ActivityIndicator,
  RefreshControl 
} from 'react-native';
import { FriendCard } from './friendCardView';
import { UserProfileScreen } from '../UserProfileActivity/userProfileScreen';
import { FriendService } from '../Services/FriendService'; // Path to your service file

export const MyFriendsScreen = () => {
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<any>(null);

  // Function to fetch data from API
  const fetchFriends = async () => {
    try {
      setLoading(true);
      const response = await FriendService.getRecommendations();
      
      if (response.status && response.users_info) {
        setFriends(response.users_info);
      }
    } catch (error) {
      console.error("Failed to fetch friends:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchFriends();
  }, []);

  // Pull to refresh handler
  const onRefresh = () => {
    setRefreshing(true);
    fetchFriends();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recommended</Text>
        <Text style={styles.subtitle}>Find your TrainMates</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FF8C00" />
          <Text style={styles.loadingText}>Finding commuters near you...</Text>
        </View>
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.user_id.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>No recommendations found yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <FriendCard 
              friend={item} 
              onPress={() => setSelectedFriend(item)}
              onMessage={() => console.log("Open Chat")}
            />
          )}
        />
      )}

      {/* Expandable Profile Page (Modal) */}
      <Modal 
        visible={!!selectedFriend} 
        animationType="slide"
        transparent={false}
        onRequestClose={() => setSelectedFriend(null)}
      >
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
          {/* Custom Back Button */}
          <Pressable style={styles.backBtn} onPress={() => setSelectedFriend(null)}>
            <Text style={styles.backBtnText}>✕ Close</Text>
          </Pressable>
          
          {selectedFriend && <UserProfileScreen friendData={selectedFriend} />}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  header: { padding: 20, backgroundColor: '#fff', marginBottom: 10 },
  title: { fontSize: 24, fontWeight: '800', color: '#000' },
  subtitle: { fontSize: 14, color: '#666' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 50 },
  loadingText: { marginTop: 10, color: '#666' },
  emptyText: { color: '#999', fontSize: 16 },
  backBtn: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 999,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  backBtnText: { color: '#fff', fontWeight: '700' }
});