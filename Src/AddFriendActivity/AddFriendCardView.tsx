import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { FriendService } from '../Services/FriendService';

export const UserRecommendationCard = ({ user }: { user: any }) => {
  const [isRequested, setIsRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAction = async () => {
    if (isRequested) return; // Prevent multiple requests for now or handle cancel
    
    setLoading(true);
    try {
      const response = await FriendService.sendRequest(user.user_id);
      if (response.status === true || response.message === "success") {
        setIsRequested(true);
      }
    } catch (error) {
      console.error("Failed to send friend request:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.userInfo}>
        {/* Profile Avatar with Initial */}
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.first_name[0]}</Text>
        </View>
        
        <View style={styles.textContainer}>
          <Text style={styles.userName}>{user.first_name} {user.last_name}</Text>
          <Text style={styles.userSub} numberOfLines={1}>
            {user.offine_name || 'Commuter'}
          </Text>
        </View>
      </View>

      <Pressable 
        onPress={handleAction}
        disabled={loading}
        style={[
          styles.actionButton, 
          isRequested ? styles.requestedBtn : styles.connectBtn
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={isRequested ? "#000" : "#fff"} />
        ) : (
          <Text style={[styles.btnText, isRequested && styles.requestedBtnText]}>
            {isRequested ? 'Requested' : 'Connect'}
          </Text>
        )}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  userInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#000', // Uber Black
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  textContainer: { marginLeft: 12, flex: 1 },
  userName: { fontSize: 16, fontWeight: '700', color: '#000' },
  userSub: { fontSize: 13, color: '#666', marginTop: 2 },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectBtn: { backgroundColor: '#000' },
  requestedBtn: { backgroundColor: '#EFEFEF' }, // Instagram-style gray
  btnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  requestedBtnText: { color: '#000' },
});