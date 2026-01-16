import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { BottomTabParamList } from "../Navigation/NavigationType";
// import Ionicons from 'react-native-vector-icons/Ionicons';
import { Home, MessageCircle, UserPlus, Circle, AlertCircleIcon, Bell, Menu, MenuSquareIcon, LucideMenu } from "lucide-react-native";
// screens import 
import { MassageFriendList } from "../MassageActivity/messageFriendList";
import { AddFriendList } from "../AddFriendActivity/addFriendList"
import { MainScreen } from "../HomeActivity/mainScreen";
import colors from "../Assets/colors";
import { Pressable } from "react-native-gesture-handler";
import { Alert } from "react-native";
const Tab = createBottomTabNavigator<BottomTabParamList>();

export const BottomTabs : React.FC = () => {
    return (
        <Tab.Navigator 
        initialRouteName="MainScreen"
        screenOptions={({ route }) => ({
            headerShown: true,
            headerStyle:{backgroundColor: colors.white},
            headerTintColor: colors.textPrimary,
            headerTitleStyle:{fontWeight: '400'},
            tabBarActiveTintColor: colors.primaryDark,
            tabBarInactiveTintColor: colors.primary,
            tabBarShowLabel: false,
            
            tabBarStyle: {
                backgroundColor: colors.white,
                borderTopColor: colors.textPrimary,
                elevation: 8,
                height: 56
            },
            tabBarLabelStyle:{
                fontSize: 12,
            },
            tabBarIcon: ({focused, color, size}) => {
                const iconSize = 24;
                let IconComponent = Circle;
                if(route.name === 'MainScreen'){
                    IconComponent = Home;
                }else if(route.name === 'MassageFriendList'){
                    IconComponent = MessageCircle;
                }else if(route.name === 'AddFriendList'){
                    IconComponent = UserPlus;
                }
                return <IconComponent color={focused ? colors.primaryDark : colors.primary} 
                size={iconSize}
                strokeWidth={focused ? 2.6 : 2} />;
            },
        })}
        >
            <Tab.Screen name="MassageFriendList" component={MassageFriendList} options={{tabBarLabel: 'Messages'}} />
            <Tab.Screen name="MainScreen" component={MainScreen} options={{tabBarLabel: 'Home',
                title: 'Discover with Friends',
                headerRight: () => (
                    <Pressable onPress={() => Alert.alert("Notification")} >  
                       <Bell color={colors.primaryDark} size={24} style={{marginRight:15}} />
                    </Pressable>
                ),
                headerLeft: () => (
                    <Pressable onPress={() => Alert.alert("Notification")} >  
                       <LucideMenu color={colors.primaryDark} size={24} style={{marginLeft:15,marginRight:10}} />
                    </Pressable>
                )
            }} />
            <Tab.Screen name="AddFriendList" component={AddFriendList} options={{tabBarLabel: 'Add Friends'}} />
        </Tab.Navigator>
    )
}