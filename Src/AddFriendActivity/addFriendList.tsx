import React, { useEffect, useState } from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl, SafeAreaView } from 'react-native';
import { UserRecommendationCard } from './AddFriendCardView';

// 1. Interface for Type Safety
export interface RecommendedUser {
  user_id: number;
  first_name: string;
  last_name: string;
  gender: string;
  email: string;
  offine_name: string; 
}

// 2. Uber-style Dummy Data
const DUMMY_USERS: RecommendedUser[] = [
  { user_id: 101, first_name: "Rahul", last_name: "Sharma", gender: "male", email: "rahul@test.com", offine_name: "Google Tech Park" },
  { user_id: 102, first_name: "Priya", last_name: "Ingle", gender: "female", email: "priya@test.com", offine_name: "HDFC Bank HQ" },
  { user_id: 103, first_name: "Amit", last_name: "Patel", gender: "male", email: "amit@test.com", offine_name: "Metro Station Hub" },
  { user_id: 104, first_name: "Sneha", last_name: "Reddy", gender: "female", email: "sneha@test.com", offine_name: "Amazon Warehouse" },
  { user_id: 105, first_name: "Vikram", last_name: "Singh", gender: "male", email: "vik@test.com", offine_name: "Prmitr College" },
];

export const AddFriendList = () => {
  const [users, setUsers] = useState<RecommendedUser[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadUsers = () => {
    setRefreshing(true);
    // Simulate API delay of 1 second
    setTimeout(() => {
      setUsers(DUMMY_USERS);
      setRefreshing(false);
    }, 1000);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <View style={styles.container}>
      {/* Uber-style Minimalist Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Suggested for you</Text>
        <Text style={styles.headerSub}>Commuters on your route</Text>
      </View>

      <FlatList
        data={users}
        keyExtractor={(item) => item.user_id.toString()}
        renderItem={({ item }) => <UserRecommendationCard user={item} />}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={loadUsers}  />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>Finding nearby commuters...</Text>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginTop: 30
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#000' },
  headerSub: { fontSize: 13, color: '#666', marginTop: 2 },
  scrollContent: { paddingBottom: 40 },
  separator: { height: 1, backgroundColor: '#f9f9f9', marginHorizontal: 20 },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' }
});