import React, { useEffect, useState } from "react";
import { View, Text, SafeAreaView, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, TextInput, StatusBar, RefreshControl } from "react-native";
import { MessageCircle, Search } from "lucide-react-native";
import { useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch } from "react-redux";
import { fetchChatFriends } from "../Redux/slices/chatSlice";
import { RootState } from "../Redux/store";
import { useTheme } from "../Context/ThemeContext";

export const MassageFriendList = () => {
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();
    const [searchQuery, setSearchQuery] = useState("");
    const [refreshing, setRefreshing] = useState(false);

    const { friends, unreadCounts, status } = useSelector((state: RootState) => state.chat);
    
    useEffect(() => {
        dispatch(fetchChatFriends() as any);
    }, [dispatch]);

    const onRefresh = React.useCallback(async () => {
        setRefreshing(true);
        await dispatch(fetchChatFriends() as any);
        setRefreshing(false);
    }, [dispatch]);

    const filteredFriends = (friends || []).filter((friend: any) => 
        (`${friend.first_name || ""} ${friend.last_name || ""}`).toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderChatItem = ({ item }: { item: any }) => {
        const unreadCount = unreadCounts[item.user_id] || 0;
        const initials = ((item.first_name?.[0] || "") + (item.last_name?.[0] || "") || "U").toUpperCase();
        
        const colors_list = isDark ? ['#1A2B48', '#1A3320', '#332510', '#2C2C2E'] : ['#E5F1FF', '#EBF9EE', '#FFF5E5', '#F2F2F7'];
        const text_colors = isDark ? ['#60A5FA', '#4ADE80', '#FBBF24', '#A1A1AA'] : ['#007AFF', '#34C759', '#FF9500', '#8E8E93'];
        const colorIndex = (item.user_id || 0) % colors_list.length;

        return (
            <TouchableOpacity 
                style={[styles.chatCard, { borderBottomColor: theme.border }]}
                onPress={() => navigation.navigate('ChatScreen', {
                    friendId: item.user_id,
                    friendName: `${item.first_name || ""} ${item.last_name || ""}`.trim() || "User",
                    friendInitials: initials
                })}
                activeOpacity={0.7}
            >
                <View style={[styles.avatar, { backgroundColor: colors_list[colorIndex] }]}>
                    <Text style={[styles.avatarText, { color: text_colors[colorIndex] }]}>{initials}</Text>
                </View>
                <View style={styles.infoContainer}>
                    <View style={styles.nameRow}>
                        <Text style={[styles.nameText, { color: theme.text }]}>{item.first_name} {item.last_name}</Text>
                        <Text style={[styles.timeText, { color: theme.textSecondary }]}>Just now</Text> 
                    </View>
                    <View style={styles.messageRow}>
                        <Text style={[styles.subText, { color: theme.textSecondary }, unreadCount > 0 && { color: theme.text, fontWeight: '600' }]} numberOfLines={1}>
                            {unreadCount > 0 ? `${unreadCount} new messages` : 'Tap to start conversation'}
                        </Text>
                        {unreadCount > 0 && (
                            <View style={[styles.unreadBadge, { backgroundColor: theme.primary }]}>
                                <Text style={styles.unreadCountText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
            <StatusBar barStyle={theme.statusBar} />
            <View style={[styles.header, { backgroundColor: theme.background }]}>
                <View style={styles.headerTop}>
                    <Text style={[styles.headerTitle, { color: theme.text }]}>Messages</Text>
                </View>
                
                <View style={[styles.searchContainer, { backgroundColor: isDark ? theme.surface : '#F3F3F3' }]}>
                    <Search size={18} color={theme.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.text }]}
                        placeholder="Search chats"
                        placeholderTextColor={theme.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {status === 'loading' && (!friends || friends.length === 0) ? (
                <View style={styles.centerLoader}>
                    <ActivityIndicator size="large" color={theme.primary} />
                </View>
            ) : (
                <FlatList
                    data={filteredFriends}
                    keyExtractor={(item) => item.user_id?.toString() || Math.random().toString()}
                    renderItem={renderChatItem}
                    contentContainerStyle={styles.listPadding}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyBox}>
                            <View style={[styles.emptyIconCircle, { backgroundColor: theme.surface }]}>
                                <MessageCircle size={40} color={theme.icon} />
                            </View>
                            <Text style={[styles.emptyTitle, { color: theme.text }]}>No chats found</Text>
                            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>When you connect with travelers, your conversations will appear here.</Text>
                        </View>
                    }
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { 
        paddingHorizontal: 24, 
        paddingTop: 40, 
        paddingBottom: 15,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    headerTitle: { fontSize: 32, fontWeight: '900', letterSpacing: -1 },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 15,
        height: 44,
    },
    searchIcon: { marginRight: 10 },
    searchInput: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
    },
    listPadding: { paddingHorizontal: 24, paddingBottom: 40 },
    chatCard: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: { fontSize: 20, fontWeight: '800' },
    infoContainer: { flex: 1 },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    nameText: { fontSize: 17, fontWeight: '700' },
    timeText: { fontSize: 12, fontWeight: '500' },
    messageRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    subText: { fontSize: 14, flex: 1, marginRight: 10 },
    unreadBadge: {
        borderRadius: 10,
        minWidth: 20,
        height: 20,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    unreadCountText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: '900',
    },
    centerLoader: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    emptyBox: { 
        alignItems: 'center', 
        justifyContent: 'center',
        marginTop: '50%',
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
    emptyText: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});