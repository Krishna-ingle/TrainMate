import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput
} from 'react-native';
import ApiHelper from '../Services/ApiHelper';

interface Friend {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  gender: string;
}

export const FriendsScreen = () => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [filteredFriends, setFilteredFriends] = useState<Friend[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchFriends = async () => {
    try {
      // Using POST as established with your other endpoints
      console.log("Fetching friends...");
      const response = await ApiHelper.post('/get_all_friends');
         console.log("Raw API Response:", response.data);
      if (response.data && response.data.status) {
        // Filter out nulls from the API response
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

  // Search logic (Instagram Style)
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

  const renderFriendItem = ({ item }: { item: Friend }) => (
    <TouchableOpacity style={styles.friendCard} activeOpacity={0.7}>
      <View style={styles.leftSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.first_name?.[0] || 'U'}</Text>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.nameText}>{item.first_name} {item.last_name}</Text>
          <Text style={styles.emailText}>{item.email}</Text>
        </View>
      </View>
      
      <TouchableOpacity style={styles.actionButton}>
        <Text style={styles.actionButtonText}>View</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Connections</Text>
        <Text style={styles.headerSubtitle}>{friends.length} active friends</Text>
      </View>

      {/* Search Bar (Instagram Style) */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search friends..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={handleSearch}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.centerLoader}>
          <ActivityIndicator size="large" color="#000" />
        </View>
      ) : (
        <FlatList
          data={filteredFriends}
          keyExtractor={(item) => item.user_id.toString()}
          renderItem={renderFriendItem}
          contentContainerStyle={styles.listPadding}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#000" />
          }
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                {searchQuery ? "No matching friends found" : "No connections yet"}
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 10 },
  headerTitle: { fontSize: 28, fontWeight: '800', color: '#000' },
  headerSubtitle: { fontSize: 14, color: '#888', marginTop: 2 },
  
  searchContainer: { paddingHorizontal: 20, marginVertical: 15 },
  searchInput: {
    backgroundColor: '#F3F3F3',
    height: 45,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#000',
  },

  listPadding: { paddingHorizontal: 20, paddingBottom: 20 },
  friendCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F9F9F9',
  },
  leftSection: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarText: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  infoContainer: { flex: 1 },
  nameText: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  emailText: { fontSize: 13, color: '#999', marginTop: 2 },

  actionButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: { color: '#000', fontSize: 14, fontWeight: 'bold' },

  centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyText: { color: '#BBB', fontSize: 16 },
});