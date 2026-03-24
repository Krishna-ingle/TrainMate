import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar, SafeAreaView, ActivityIndicator } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { UserPlus, MapPin, MessageSquare, Bell, Trash2, CheckCircle2 } from 'lucide-react-native';
import { RootState, AppDispatch } from '../Redux/store';
import { markAsRead, clearNotifications, setNotificationStatus } from '../Redux/slices/notificationSlice';
import { fetchChatFriends } from '../Redux/slices/chatSlice';
import NotificationService from '../Services/NotificationService';
import ApiHelper from '../Services/ApiHelper';
import { useTheme } from '../Context/ThemeContext';

const formatRelativeTime = (timestamp: string) => {
  const now = new Date();
  const past = new Date(timestamp);
  const diffInMs = now.getTime() - past.getTime();
  const diffInMins = Math.floor(diffInMs / 60000);
  
  if (diffInMins < 1) return 'Just now';
  if (diffInMins < 60) return `${diffInMins}m ago`;
  const diffInHours = Math.floor(diffInMins / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  return past.toLocaleDateString();
};

const getNotificationConfig = (type: string, isDark: boolean) => {
  switch (type) {
    case 'friend_request':
    case 'friend_request_response':
      return { icon: UserPlus, color: '#007AFF', bg: isDark ? 'rgba(0, 122, 255, 0.15)' : '#E5F1FF' };
    case 'station_reached':
      return { icon: MapPin, color: '#34C759', bg: isDark ? 'rgba(52, 199, 89, 0.15)' : '#EBF9EE' };
    case 'chat':
    case 'new_message':
      return { icon: MessageSquare, color: '#FF9500', bg: isDark ? 'rgba(255, 149, 0, 0.15)' : '#FFF5E5' };
    default:
      return { icon: Bell, color: '#8E8E93', bg: isDark ? 'rgba(142, 142, 147, 0.15)' : '#F2F2F7' };
  }
};

export const NotificationsScreen = () => {
  const { theme, isDark } = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const notifications = useSelector((state: RootState) => state.notifications.notifications);

  const [processingState, setProcessingState] = useState<Record<string, 'accepted' | 'rejected' | null>>({});

  const handleResponse = async (id: string, senderId: number, status: 'accepted' | 'rejected') => {
    try {
      setProcessingState(prev => ({ ...prev, [id]: status }));
      
      // Main backend API call
      const endpoint = status === 'accepted' ? '/accept_friend_request' : '/reject_friend_request';
      await ApiHelper.post(endpoint, { sender_id: senderId });

      await NotificationService.respondFriendRequest(senderId, status);
      dispatch(setNotificationStatus({ id, status }));

      if (status === 'accepted') {
        dispatch(fetchChatFriends() as any);
      }
    } catch (error) {
       console.error("Error processing friend request:", error);
    } finally {
      setProcessingState(prev => ({ ...prev, [id]: null }));
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const mType = (item.type || "").toLowerCase();
    const config = getNotificationConfig(mType, isDark);
    const IconComponent = config.icon;
    const isFriendReq = mType === 'friend_request';
    const senderId = item.data?.sender_id || item.data?.sender;

    return (
      <View style={[styles.notificationCard, { borderBottomColor: theme.border }]}>
        <TouchableOpacity 
          style={{ flexDirection: 'row', flex: 1 }}
          onPress={() => !item.isRead && dispatch(markAsRead(item.id))}
          disabled={item.isRead && !isFriendReq} 
          activeOpacity={0.8}
        >
          <View style={[styles.iconWrapper, { backgroundColor: config.bg }]}>
            <IconComponent size={20} color={config.color} />
          </View>
          <View style={styles.textDetails}>
            <View style={styles.titleRow}>
              <Text style={[styles.titleText, { color: theme.text }, !item.isRead && styles.unreadTitle]}>{item.title}</Text>
              {!item.isRead && <View style={[styles.unreadDot, { backgroundColor: theme.primary }]} />}
            </View>
            <Text style={[styles.messageText, { color: theme.textSecondary }]} numberOfLines={2}>{item.message}</Text>
            
            {isFriendReq && senderId && (
              <View style={styles.actionRow}>
                {item.status ? (
                  <View style={[styles.statusBadge, { backgroundColor: item.status === 'accepted' ? (isDark ? 'rgba(52, 199, 89, 0.15)' : '#EBF9EE') : (isDark ? 'rgba(255, 149, 0, 0.15)' : '#FFF5E5') }]}>
                    <Text style={[styles.statusText, { color: item.status === 'accepted' ? '#34C759' : '#FF9500' }]}>
                      {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                    </Text>
                  </View>
                ) : (
                  <>
                    <TouchableOpacity 
                      style={[styles.actionBtn, styles.acceptBtn, { backgroundColor: theme.text }, processingState[item.id] === 'rejected' && { opacity: 0.5 }]}
                      onPress={() => handleResponse(item.id, Number(senderId), 'accepted')}
                      disabled={!!processingState[item.id]}
                    >
                      {processingState[item.id] === 'accepted' ? (
                        <ActivityIndicator size="small" color={theme.surface} />
                      ) : (
                        <Text style={[styles.acceptText, { color: theme.surface }]}>Accept</Text>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity 
                      style={[styles.actionBtn, styles.rejectBtn, { backgroundColor: theme.surface }, processingState[item.id] === 'accepted' && { opacity: 0.5 }]}
                      onPress={() => handleResponse(item.id, Number(senderId), 'rejected')}
                      disabled={!!processingState[item.id]}
                    >
                      {processingState[item.id] === 'rejected' ? (
                        <ActivityIndicator size="small" color={theme.textSecondary} />
                      ) : (
                        <Text style={[styles.rejectText, { color: theme.textSecondary }]}>Reject</Text>
                      )}
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
            <Text style={[styles.timeText, { color: theme.textSecondary }]}>{formatRelativeTime(item.timestamp)}</Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={[styles.header, { backgroundColor: theme.background }]}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Notifications</Text>
        {notifications.length > 0 && (
          <TouchableOpacity 
            onPress={() => dispatch(clearNotifications())}
            style={[styles.clearBtn, { backgroundColor: theme.surface }]}
          >
            <Trash2 color={theme.icon} size={20} />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconCircle, { backgroundColor: theme.surface }]}>
              <CheckCircle2 size={40} color={theme.icon} />
            </View>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>You're all caught up</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>No new notifications at the moment. We'll let you know when something happens.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 20,
  },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  notificationCard: {
    flexDirection: 'row',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  titleText: { fontSize: 15, fontWeight: '600', flex: 1 },
  unreadTitle: { fontWeight: '800' },
  unreadDot: { width: 8, height: 8, borderRadius: 4, marginLeft: 8 },
  messageText: { fontSize: 14, lineHeight: 20, marginBottom: 6 },
  timeText: { fontSize: 12, fontWeight: '500' },
  actionRow: { flexDirection: 'row', marginTop: 12, marginBottom: 8 },
  actionBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, marginRight: 10, justifyContent: 'center', alignItems: 'center' },
  acceptBtn: {},
  rejectBtn: {},
  acceptText: { fontSize: 13, fontWeight: '700' },
  rejectText: { fontSize: 13, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6 },
  statusText: { fontSize: 12, fontWeight: '700' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: '60%', paddingHorizontal: 40 },
  emptyIconCircle: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '800', marginBottom: 10, textAlign: 'center' },
  emptySub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
