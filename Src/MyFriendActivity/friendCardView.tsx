import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { FriendService } from '../Services/FriendService'; // Path to your service file

export const FriendCard = ({ friend, onPress }: any) => {
  const [isRequested, setIsRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  // Logic to handle Connect/Cancel toggle
  const handleConnectionAction = async () => {
    setLoading(true);
    try {
      if (!isRequested) {
        // CALL SEND REQUEST API
        const response = await FriendService.sendRequest(friend.user_id);
        if (response.status) {
          setIsRequested(true);
          console.log("Connect Request Sent to:", friend.user_id);
        } else {
          Alert.alert("Request Failed", response.comments || "Try again later");
        }
      } else {
        // CALL CANCEL REQUEST API
        const response = await FriendService.cancelRequest(friend.user_id);
        if (response.status) {
          setIsRequested(false);
          console.log("Connect Request Cancelled for:", friend.user_id);
        } else {
          Alert.alert("Cancel Failed", response.comments || "Try again later");
        }
      }
    } catch (error: any) {
      console.error("Friend Action Error:", error);
      Alert.alert("Error", "Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.infoContainer}>
        {/* Profile Avatar */}
        <View style={styles.avatarMini}>
          <Text style={styles.avatarTextMini}>
            {friend.first_name ? friend.first_name[0] : 'U'}
          </Text>
        </View>

        {/* User Details */}
        <View style={styles.nameContainer}>
          <Text style={styles.friendName} numberOfLines={1}>
            {friend.first_name} {friend.last_name}
          </Text>
          <Text style={styles.friendSub} numberOfLines={1}>
            {friend.offine_name || "Daily Commuter"}
          </Text>
        </View>
      </View>

      {/* Dynamic Action Button */}
      <Pressable 
        style={[
          styles.actionBtn, 
          isRequested ? styles.requestedBtn : styles.connectBtn
        ]} 
        onPress={handleConnectionAction}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color={isRequested ? "#666" : "#fff"} />
        ) : (
          <Text style={[styles.btnText, isRequested ? styles.requestedText : styles.connectText]}>
            {isRequested ? "Cancel" : "Connect"}
          </Text>
        )}
      </Pressable>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 16,
    // Shadow for Android & iOS
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  infoContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    flex: 1 
  },
  avatarMini: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1A1A1A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTextMini: { 
    color: '#fff', 
    fontWeight: 'bold', 
    fontSize: 18 
  },
  nameContainer: { 
    marginLeft: 14, 
    flex: 1, 
    paddingRight: 8 
  },
  friendName: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: '#000' 
  },
  friendSub: { 
    fontSize: 12, 
    color: '#888', 
    marginTop: 2 
  },
  
  // Button Base
  actionBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 25,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // State: Connect (Initial)
  connectBtn: {
    backgroundColor: '#FF8C00', // TrainMate Orange
  },
  connectText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },

  // State: Requested (Sent)
  requestedBtn: {
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  requestedText: {
    color: '#666',
    fontWeight: '700',
    fontSize: 13,
  },
  
  btnText: {
    letterSpacing: 0.5,
  }
});