import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Pressable, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { FriendService } from '../Services/FriendService';
import { MapPin } from 'lucide-react-native';
import { useTheme } from '../Context/ThemeContext';

export const FriendCard = ({ friend, onPress, currentUserTravel }: any) => {
  const { theme, isDark } = useTheme();
  const [isRequested, setIsRequested] = useState(false);
  const [loading, setLoading] = useState(false);

  // Identify commonalities
  const isSameSource = currentUserTravel?.soureceStation && friend.soureceStation && 
                       currentUserTravel.soureceStation.toLowerCase().trim() === friend.soureceStation.toLowerCase().trim();
  const isSameDest = currentUserTravel?.destinationStation && friend.destinationStation && 
                     currentUserTravel.destinationStation.toLowerCase().trim() === friend.destinationStation.toLowerCase().trim();
  const hasCommonality = isSameSource || isSameDest;

  const handleConnectionAction = async () => {
    setLoading(true);
    try {
      if (!isRequested) {
        const response = await FriendService.sendRequest(friend.user_id);
        if (response.status) {
          setIsRequested(true);
        } else {
          Alert.alert("Request Failed", response.comments || "Try again later");
        }
      } else {
        const response = await FriendService.cancelRequest(friend.user_id);
        if (response.status) {
          setIsRequested(false);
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

  const initials = ((friend.first_name?.[0] || "") + (friend.last_name?.[0] || "") || "U").toUpperCase();
  const colors_list = isDark ? ['#1A2B48', '#1A3320', '#332510', '#2C2C2E'] : ['#E5F1FF', '#EBF9EE', '#FFF5E5', '#F2F2F7'];
  const text_colors = isDark ? ['#60A5FA', '#4ADE80', '#FBBF24', '#A1A1AA'] : ['#007AFF', '#34C759', '#FF9500', '#8E8E93'];
  const colorIndex = (friend.user_id || 0) % colors_list.length;

  return (
    <Pressable style={[styles.card, { borderBottomColor: theme.border }]} onPress={onPress}>
      <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: colors_list[colorIndex] }]}>
            <Text style={[styles.avatarText, { color: text_colors[colorIndex] }]}>{initials}</Text>
          </View>
      </View>

      <View style={styles.infoColumn}>
        <View style={styles.nameRow}>
          <Text style={[styles.friendName, { color: theme.text }]} numberOfLines={1}>
            {friend.first_name} {friend.last_name}
          </Text>
        </View>
        

        {hasCommonality && (
          <View style={[styles.commonRow, { backgroundColor: isDark ? 'rgba(255, 140, 0, 0.15)' : '#FFF5E5' }]}>
             <MapPin size={10} color={theme.primary} style={{ marginRight: 4 }} />
             <Text style={[styles.commonText, { color: theme.primary }]}>
                {isSameSource && isSameDest ? "Same Route" : isSameSource ? "Same Source" : "Same Destination"}
             </Text>
          </View>
        )}
      </View>

      <Pressable 
        style={[
          styles.actionBtn, 
          isRequested ? [styles.requestedBtn, { backgroundColor: isDark ? theme.surface : '#F3F3F3' }] : [styles.connectBtn, { backgroundColor: theme.primary }]
        ]} 
        onPress={handleConnectionAction}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color={isRequested ? theme.textSecondary : "#FFF"} />
        ) : (
          <Text style={[styles.btnText, isRequested ? [styles.requestedText, { color: theme.textSecondary }] : styles.connectText]}>
            {isRequested ? "Sent" : "Connect"}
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
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800' },
  infoColumn: { flex: 1, justifyContent: 'center' },
  nameRow: { marginBottom: 2 },
  friendName: { 
    fontSize: 17, 
    fontWeight: '700', 
  },
  commonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  commonText: { 
    fontSize: 10, 
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    minWidth: 85,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { fontSize: 13, fontWeight: '800' },
  connectText: { color: '#FFF' },
});