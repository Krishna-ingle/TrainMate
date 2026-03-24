import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  SafeAreaView,
  StatusBar,
  Modal,
  TouchableWithoutFeedback
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';
import { useTheme } from '../Context/ThemeContext';
import { Search, User, MoreVertical } from 'lucide-react-native';
import { useDispatch } from 'react-redux';
import { fetchChatFriends } from '../Redux/slices/chatSlice';
import { Alert } from 'react-native';

interface Friend {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
}

export const FriendsScreen = () => {
  const { theme, isDark } = useTheme();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [filteredFriends, setFilteredFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFriend, setSelectedFriend] = useState<{ id: number; name: string } | null>(null);
  const dispatch = useDispatch();

  const fetchFriends = async () => {
    try {
      const response = await ApiHelper.post('/get_all_friends');
      if (response.data && response.data.status) {
        const validFriends = (response.data.friends || []).filter((f: any) => f !== null);
        setFriends(validFriends);
        setFilteredFriends(validFriends);
      }
    } catch (error) {
      console.error("Fetch Friends Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredFriends(friends);
    } else {
      const filtered = friends.filter(friend => 
        `${friend.first_name} ${friend.last_name}`.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredFriends(filtered);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFriends();
  };

  const handleUnfriend = async (friendId: number, friendName: string) => {
    try {
      setLoading(true);
      const res = await ApiHelper.post('/remove_friend', { friend_id: friendId });
      if (res.data?.status || res.data?.message) {
        setFriends(prev => prev.filter(f => f.user_id !== friendId));
        setFilteredFriends(prev => prev.filter(f => f.user_id !== friendId));
        dispatch(fetchChatFriends() as any);
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", `Could not unfriend ${friendName}`);
    } finally {
      setLoading(false);
    }
  };

  const handleBlock = async (friendId: number, friendName: string) => {
    try {
      setLoading(true);
      const res = await ApiHelper.post('/block_user', { friend_id: friendId });
      if (res.data?.status || res.data?.message) {
        setFriends(prev => prev.filter(f => f.user_id !== friendId));
        setFilteredFriends(prev => prev.filter(f => f.user_id !== friendId));
        dispatch(fetchChatFriends() as any);
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", `Could not block ${friendName}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuPress = (friendId: number, friendName: string) => {
    setSelectedFriend({ id: friendId, name: friendName });
  };

  const renderFriendItem = ({ item }: { item: Friend }) => (
    <TouchableOpacity style={[styles.friendCard, { borderBottomColor: theme.border }]} activeOpacity={0.7}>
      <View style={styles.leftSection}>
        <View style={[styles.avatar, { backgroundColor: isDark ? theme.primary : '#000' }]}>
          <Text style={[styles.avatarText, { color: '#FFF' }]}>{item.first_name?.[0] || 'U'}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={[styles.nameText, { color: theme.text }]}>{item.first_name} {item.last_name}</Text>
          <Text style={[styles.emailText, { color: theme.textSecondary }]}>{item.email}</Text>
        </View>
      </View>
      
      <TouchableOpacity 
        style={styles.moreButton} 
        onPress={() => handleMenuPress(item.user_id, item.first_name)}
      >
        <MoreVertical size={20} color={theme.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Connections</Text>
        <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>{friends.length} active friends</Text>
      </View>

      <Modal
        transparent
        visible={!!selectedFriend}
        animationType="fade"
        onRequestClose={() => setSelectedFriend(null)}
      >
        <TouchableWithoutFeedback onPress={() => setSelectedFriend(null)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={[styles.modalContent, { backgroundColor: theme.background, borderColor: theme.border }]}>
                <Text style={[styles.modalTitle, { color: theme.text }]}>Manage Connection</Text>
                <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>
                  What would you like to do with {selectedFriend?.name}?
                </Text>

                <View style={styles.buttonContainer}>
                  <TouchableOpacity 
                    style={[styles.modalButton, { backgroundColor: '#FF6B6B' }]}
                    onPress={() => {
                      const friend = selectedFriend;
                      setSelectedFriend(null);
                      if (friend) handleUnfriend(friend.id, friend.name);
                    }}
                  >
                    <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Unfriend</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.modalButton, { backgroundColor: '#FF6B6B' }]}
                    onPress={() => {
                      const friend = selectedFriend;
                      setSelectedFriend(null);
                      if (friend) handleBlock(friend.id, friend.name);
                    }}
                  >
                    <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Block</Text>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={[styles.modalButton, { backgroundColor: isDark ? theme.surface : '#F5F5F5' }]}
                    onPress={() => setSelectedFriend(null)}
                  >
                    <Text style={[styles.modalButtonText, { color: theme.text }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <View style={styles.searchContainer}>
        <View style={[styles.searchWrapper, { backgroundColor: theme.surface }]}>
          <Search size={18} color={theme.textSecondary} style={{ marginLeft: 12 }} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search friends..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredFriends}
          keyExtractor={(item) => item.user_id.toString()}
          renderItem={renderFriendItem}
          contentContainerStyle={styles.listPadding}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {searchQuery ? "No matching friends found" : "No connections yet"}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSubtitle: { fontSize: 14, marginTop: 2 },
  
  searchContainer: { paddingHorizontal: 20, marginVertical: 15 },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 45,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 10,
    fontSize: 16,
  },

  listPadding: { paddingHorizontal: 20, paddingBottom: 20 },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  leftSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { fontSize: 20, fontWeight: '700' },
  infoContainer: { flex: 1 },
  nameText: { fontSize: 17, fontWeight: '700' },
  emailText: { fontSize: 13, marginTop: 2 },

  moreButton: {
    padding: 8,
    borderRadius: 8,
  },

  centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 12, // Native React Native gap support for flex children
  },
  modalButton: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});