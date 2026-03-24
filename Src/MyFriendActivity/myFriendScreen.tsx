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
  RefreshControl,
  StatusBar
} from 'react-native';
import { FriendCard } from './friendCardView';
import { UserProfileScreen } from '../UserProfileActivity/userProfileScreen';
import { FriendService } from '../Services/FriendService';
import { useSelector } from 'react-redux';
import { RootState } from '../Redux/store';
import { Users } from 'lucide-react-native';
import { useTheme } from '../Context/ThemeContext';

export const MyFriendsScreen = () => {
  const { theme, isDark } = useTheme();
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<any>(null);
  
  const currentUserTravel = useSelector((state: RootState) => state.travelInfo);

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

  useEffect(() => {
    fetchFriends();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchFriends();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <View style={styles.headerTop}>
          <Text style={[styles.title, { color: theme.text }]}>Recommended</Text>
        </View>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Discover travelers sharing your journey</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.textSecondary }]}>Finding travelers...</Text>
        </View>
      ) : (
        <FlatList
          data={friends}
          keyExtractor={(item) => item.user_id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listPadding}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={[styles.emptyIconCircle, { backgroundColor: theme.surface }]}>
                <Users size={40} color={theme.icon} />
              </View>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>No recommendations yet</Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>We'll suggest commuters once more people join this route.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <FriendCard 
              friend={item} 
              currentUserTravel={currentUserTravel}
              onPress={() => setSelectedFriend(item)}
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Expandable Profile Page (Modal) */}
      <Modal 
        visible={!!selectedFriend} 
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setSelectedFriend(null)}
      >
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
          <Pressable style={styles.closeBtn} onPress={() => setSelectedFriend(null)}>
            <Text style={[styles.closeBtnText, { color: theme.text }]}>✕ Close</Text>
          </Pressable>
          {selectedFriend && <UserProfileScreen friendData={selectedFriend} />}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { 
    paddingHorizontal: 24, 
    paddingTop: 45, 
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -1 },
  subtitle: { fontSize: 15, fontWeight: '500', marginTop: 4 },
  listPadding: { paddingHorizontal: 24, paddingBottom: 40 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, fontWeight: '500' },
  emptyContainer: { 
    alignItems: 'center', 
    justifyContent: 'center',
    marginTop: '40%',
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginBottom: 10 },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
  closeBtn: {
    padding: 20,
    alignSelf: 'flex-start',
  },
  closeBtnText: { fontSize: 17, fontWeight: '700' }
});