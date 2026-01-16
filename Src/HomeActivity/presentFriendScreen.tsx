import React from 'react';
import { View, Text } from 'react-native';
import  colors  from '../Assets/colors';
import { User } from 'lucide-react-native';

const UserCardView = () => {
    return (
        <View style={{ height: 80, backgroundColor: colors.white,
            justifyContent: 'space-between', alignItems: 'center',flexDirection: 'row',
            padding:10,
        }}>
            <View style={{flexDirection:'row', alignItems:'center'}}>
                <View style={{backgroundColor: colors.primary + '20',
                    borderRadius: '50%',
                    padding: 8,
                    alignItems:'center',
                }}>
                    <Text style={{color: colors.primary, fontWeight: 'bold', fontSize: 24,alignSelf:'center'}}>IK</Text>
                </View>
                <View style={{flexDirection: 'column',width:'65%',marginLeft:10,}}>
                    <Text style={{color: colors.textPrimary, fontWeight: 'bold', fontSize: 16}}>Krishna Ingle</Text>
                    <Text style={{color: colors.textSecondary, fontSize: 12,marginTop:4}}>Prof. Ram Meghe Institude of technology and research</Text>
                </View>
            </View>
            <View style={{backgroundColor: colors.primary + '20',
                borderRadius: 10,
                paddingVertical: 6,
                paddingHorizontal: 10,
                marginRight:40,
            }}>
                <Text style={{color: colors.primary, fontWeight: 'bold'}}>Call Now</Text>
            </View>
        </View>
    );
}
export const PresentFriendScreen = () => {
    return (
        <View style={{flex:1, backgroundColor: colors.background}}>
            <UserCardView />
            <UserCardView />
        </View>
    );
}