import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
  Modal,
  TouchableWithoutFeedback,
  Alert
} from 'react-native';
import { Send, ChevronLeft, MoreVertical } from 'lucide-react-native';
import { useDispatch } from 'react-redux';
import { clearUnread, setActiveChat, fetchChatFriends } from '../Redux/slices/chatSlice';
import NotificationService from '../Services/NotificationService';
import { useTheme } from '../Context/ThemeContext';
import ApiHelper from '../Services/ApiHelper';

interface Message {
  id: string;
  text: string;
  senderId: number | 'me';
  timestamp: Date;
}

const PAGE_LIMIT = 20;

const messageCache: Record<number, Message[]> = {};
const offsetCache: Record<number, number> = {};
const hasMoreCache: Record<number, boolean> = {};

export const ChatScreen = ({ route, navigation }: any) => {
  const { theme, isDark } = useTheme();
  const { friendId, friendName, friendInitials } = route.params;
  const dispatch = useDispatch();

  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<Message[]>(messageCache[friendId] || []);
  const [offset, setOffset] = useState(offsetCache[friendId] || 0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(hasMoreCache[friendId] ?? true);
  const [initialLoad, setInitialLoad] = useState(!messageCache[friendId]);
  const [menuVisible, setMenuVisible] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  const loadMessages = useCallback(async (currentOffset: number) => {
    if (loading || (!hasMore && currentOffset !== 0)) return;
    setLoading(true);
    try {
      const response = await NotificationService.getChatHistory(friendId, currentOffset, PAGE_LIMIT);
      
      let history: any[] = [];
      if (Array.isArray(response)) {
        history = response;
      } else if (response.messages && Array.isArray(response.messages)) {
        history = response.messages;
      } else if (response.history && Array.isArray(response.history)) {
        history = response.history;
      } else if (response.chats && Array.isArray(response.chats)) {
        history = response.chats;
      } else if (response.chat_history && Array.isArray(response.chat_history)) {
        history = response.chat_history;
      } else if (response.data && Array.isArray(response.data)) {
        history = response.data;
      }

      const newMessages: Message[] = history.map((msg: any) => ({
        id: msg.id?.toString() || Math.random().toString(),
        text: msg.content || msg.message || msg.text || '',
        senderId: msg.sender_id === friendId ? friendId : 'me',
        timestamp: new Date(msg.created_at || msg.timestamp || Date.now())
      }));

      const hasMoreData = newMessages.length >= PAGE_LIMIT;
      hasMoreCache[friendId] = hasMoreData;
      setHasMore(hasMoreData);

      if (currentOffset === 0) {
        setMessages(newMessages);
        messageCache[friendId] = newMessages;
      } else {
        setMessages(prev => {
          const combined = [...prev, ...newMessages];
          messageCache[friendId] = combined;
          return combined;
        });
      }
      
      const nextOffset = currentOffset + PAGE_LIMIT;
      setOffset(nextOffset);
      offsetCache[friendId] = nextOffset;
    } catch (error: any) {
      console.error("Failed to load chat history", error.response?.data || error);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  }, [friendId, loading, hasMore]);

  useEffect(() => {
    dispatch(setActiveChat(friendId));
    dispatch(clearUnread(friendId));

    if (!messageCache[friendId]) {
      loadMessages(0);
    }

    const handleNewMessage = (eventData: any) => {
      const payload = eventData.data ? eventData.data : eventData;
      const sId = payload.sender_id || payload.senderId || eventData.actor_id || payload.sender;
      if (sId && String(sId) === String(friendId)) {
        dispatch(clearUnread(friendId));
        const messageContent = payload.content || eventData.body || payload.message || payload.text;
        if (messageContent) {
          const incomingMessage: Message = {
            id: payload.id?.toString() || eventData.id?.toString() || Math.random().toString(),
            text: messageContent,
            senderId: friendId,
            timestamp: new Date(payload.created_at || eventData.created_at || payload.timestamp || Date.now())
          };
          setMessages(prev => {
            if (prev.some(m => m.id === incomingMessage.id)) return prev;
            const updated = [incomingMessage, ...prev];
            messageCache[friendId] = updated;
            return updated;
          });
        }
      }
    };
    NotificationService.addMessageListener(handleNewMessage);
    return () => {
      dispatch(setActiveChat(null));
      NotificationService.removeMessageListener(handleNewMessage);
    };
  }, [friendId, loadMessages, dispatch]);

  const handleLoadMore = () => {
    if (hasMore && !loading) loadMessages(offset);
  };

  const sendMessage = async () => {
    if (messageText.trim().length === 0) return;
    const content = messageText.trim();
    const newMessage: Message = {
      id: Date.now().toString() + Math.random().toString(),
      text: content,
      senderId: 'me',
      timestamp: new Date(),
    };
    setMessages(prev => {
      const updated = [newMessage, ...prev];
      messageCache[friendId] = updated;
      return updated;
    });
    setMessageText('');
    try {
      await NotificationService.sendChatMessage(friendId, content);
    } catch (error) {
      console.error("Failed to send message", error);
    }
  };

  const handleUnfriend = async () => {
    try {
      const res = await ApiHelper.post('/remove_friend', { friend_id: friendId });
      if (res.data?.status || res.data?.message) {
        setMenuVisible(null as any);
        dispatch(fetchChatFriends() as any);
        navigation.goBack();
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", `Could not unfriend ${friendName}`);
    }
  };

  const handleBlock = async () => {
    try {
      const res = await ApiHelper.post('/block_user', { friend_id: friendId });
      if (res.data?.status || res.data?.message) {
        setMenuVisible(null as any);
        dispatch(fetchChatFriends() as any);
        navigation.goBack();
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Error", `Could not block ${friendName}`);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMe = item.senderId === 'me';
    return (
      <View style={[
        styles.messageBubble, 
        isMe ? styles.messageMe : [styles.messageFriend, { backgroundColor: isDark ? theme.surface : '#FFFFFF', borderColor: theme.border }]
      ]}>
        <Text style={[styles.messageText, isMe ? styles.messageTextMe : { color: theme.text }]}>
          {item.text}
        </Text>
        <Text style={[styles.timeText, isMe ? styles.timeTextMe : { color: theme.textSecondary }]}>
          {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} />
      <View style={[styles.header, { backgroundColor: theme.background, borderBottomColor: theme.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <ChevronLeft size={28} color={theme.icon} />
        </TouchableOpacity>
        <View style={[styles.headerAvatar, { backgroundColor: theme.surface }]}>
          <Text style={[styles.headerAvatarText, { color: theme.text }]}>{friendInitials}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={[styles.headerName, { color: theme.text }]}>{friendName}</Text>
        </View>
        <TouchableOpacity style={styles.menuButton} onPress={() => setMenuVisible(true)} activeOpacity={0.7}>
          <MoreVertical size={24} color={theme.icon} />
        </TouchableOpacity>
      </View>

      <Modal
        transparent
        visible={menuVisible}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setMenuVisible(false)}
        >
          <View style={[styles.menuDropdown, { backgroundColor: theme.background, borderColor: theme.border }]}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                handleUnfriend();
              }}
            >
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Unfriend</Text>
            </TouchableOpacity>

            <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => {
                setMenuVisible(false);
                handleBlock();
              }}
            >
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Block</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
      <KeyboardAvoidingView 
        style={[styles.keyboardView, { backgroundColor: isDark ? theme.background : '#F9F9F9' }]} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {initialLoad ? (
          <ActivityIndicator size="large" color={theme.primary} style={{ flex: 1 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.chatContainer}
            inverted
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            showsVerticalScrollIndicator={false}
            ListFooterComponent={loading && hasMore && !initialLoad ? <ActivityIndicator size="small" color={theme.primary} style={{ padding: 10 }} /> : null}
          />
        )}
        <View style={[styles.inputArea, { backgroundColor: theme.background, borderTopColor: theme.border }]}>
          <View style={[styles.inputContainer, { backgroundColor: theme.surface }]}>
            <TextInput
              style={[styles.textInput, { color: theme.text }]}
              placeholder="Message..."
              placeholderTextColor={theme.textSecondary}
              value={messageText}
              onChangeText={setMessageText}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendButton, messageText.trim() ? { backgroundColor: theme.primary } : null]} 
              onPress={sendMessage}
              disabled={!messageText.trim()}
              activeOpacity={0.8}
            >
              <Send size={18} color={messageText.trim() ? "#FFF" : theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0 },
  keyboardView: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1 },
  backButton: { padding: 4, marginRight: 8 },
  headerAvatar: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerAvatarText: { fontSize: 18, fontWeight: '800' },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 18, fontWeight: '800', letterSpacing: -0.5 },
  chatContainer: { paddingHorizontal: 16, paddingVertical: 20, flexGrow: 1 },
  messageBubble: { maxWidth: '80%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2, elevation: 1 },
  messageMe: { alignSelf: 'flex-end', backgroundColor: '#FF8C00', borderBottomRightRadius: 4 },
  messageFriend: { alignSelf: 'flex-start', borderBottomLeftRadius: 4, borderWidth: 1 },
  messageText: { fontSize: 16, lineHeight: 22 },
  messageTextMe: { color: '#FFFFFF', fontWeight: '500' },
  timeText: { fontSize: 10, marginTop: 6, alignSelf: 'flex-end' },
  timeTextMe: { color: 'rgba(255,255,255,0.7)' },
  inputArea: { borderTopWidth: 1, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 24 : 12, paddingHorizontal: 16 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 4 },
  textInput: { flex: 1, minHeight: 40, maxHeight: 120, fontSize: 16, paddingTop: 8, paddingBottom: 8 },
  sendButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center', marginLeft: 10, marginBottom: 4 },
  
  menuButton: { padding: 4, marginLeft: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  menuDropdown: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 100 : 70, // Positioned below header
    right: 16,
    width: 150,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  menuItemText: {
    fontSize: 16,
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    width: '100%',
  },
});
