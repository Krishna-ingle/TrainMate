import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { fetchStationFriends } from '../Redux/slices/chatSlice';
import { useTheme } from '../Context/ThemeContext';

const UserCardView = ({ friend, theme }: { friend: any, theme: any }) => {
    const navigation = useNavigation<any>();
    
    // Fallbacks just in case
    const firstName = friend?.first_name || 'Unknown';
    const lastName = friend?.last_name || '';
    const initials = firstName.charAt(0) + (lastName ? lastName.charAt(0) : '');
    const fullName = `${firstName} ${lastName}`.trim();

    return (
        <View style={{ height: 80, backgroundColor: theme.background,
            justifyContent: 'space-between', alignItems: 'center', flexDirection: 'row', padding: 10,
            borderBottomWidth: 1, borderBottomColor: theme.border
        }}>
            <View style={{flexDirection:'row', alignItems:'center', flex: 1}}>
                <View style={{backgroundColor: theme.surface,
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    justifyContent:'center',
                    alignItems:'center',
                }}>
                    <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 20}}>{initials.toUpperCase()}</Text>
                </View>
                <View style={{flexDirection: 'column', flex: 1, marginLeft:10}}>
                    <Text style={{color: theme.text, fontWeight: 'bold', fontSize: 16}} numberOfLines={1}>{fullName}</Text>
                    <Text style={{color: theme.primary, fontSize: 12, marginTop:4}}>Present at Station</Text>
                </View>
            </View>
            
            <TouchableOpacity 
                style={{backgroundColor: theme.surface,
                    borderRadius: 10,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    marginLeft: 10,
                }}
                onPress={() => navigation.navigate('ChatScreen', {
                    friendId: friend.user_id,
                    friendName: fullName,
                    friendInitials: initials.toUpperCase()
                })}
            >
                <Text style={{color: theme.primary, fontWeight: 'bold', fontSize: 13}}>Message</Text>
            </TouchableOpacity>
        </View>
    );
};

export const PresentFriendScreen = () => {
    const { theme } = useTheme();
    const dispatch = useDispatch();
    const stationFriends = useSelector((state: any) => state.chat.stationFriends || []);
    const [refreshing, setRefreshing] = React.useState(false);

    useEffect(() => {
        dispatch(fetchStationFriends() as any);
    }, [dispatch]);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await dispatch(fetchStationFriends() as any);
        setRefreshing(false);
    }, [dispatch]);

    const renderEmpty = () => {
        if (refreshing) {
            return <ActivityIndicator size="large" color={theme.primary} style={{marginTop: 50}} />;
        }
        return (
            <View style={{alignItems: 'center', marginTop: 50}}>
                <Text style={{color: theme.textSecondary}}>No friends present at the station</Text>
            </View>
        );
    };

    return (
        <View style={{flex:1, backgroundColor: theme.background}}>
            <FlatList 
                data={stationFriends}
                keyExtractor={(item, index) => item.user_id?.toString() || index.toString()}
                renderItem={({item}) => <UserCardView friend={item} theme={theme} />}
                ListEmptyComponent={renderEmpty}
                contentContainerStyle={{ paddingBottom: 20 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.primary]} tintColor={theme.primary} />
                }
            />
        </View>
    );
}