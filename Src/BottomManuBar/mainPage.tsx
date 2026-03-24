import React from "react";
import { View, Platform, StyleSheet, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { 
  Home, 
  MessageCircle, 
  UserPlus, 
  User 
} from "lucide-react-native";

// Screen Imports
import { MassageFriendList } from "../MassageActivity/messageFriendList";
import { MainScreen } from "../HomeActivity/mainScreen";
import { MyFriendsScreen } from "../MyFriendActivity/myFriendScreen";
import { UserProfileScreen } from "../UserProfileActivity/userProfileScreen";
import { useSelector } from "react-redux";
import { useTheme } from "../Context/ThemeContext";

const Tab = createBottomTabNavigator();

export const BottomTabs: React.FC = () => {
  const { theme, isDark } = useTheme();
  const unreadCounts = useSelector((state: any) => state.chat.unreadCounts);
  const totalUnread = Object.values(unreadCounts).reduce((acc: number, curr: any) => acc + (typeof curr === 'number' ? curr : 0), 0) as number;

  return (
    <Tab.Navigator
      initialRouteName="MainScreen"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        
        tabBarStyle: {
          backgroundColor: theme.surface,
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          borderTopWidth: isDark ? 1 : 0,
          borderTopColor: theme.border,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 10,
        },

        tabBarIcon: ({ focused }) => {
          let IconComponent;
          const iconSize = 24;

          if (route.name === 'MainScreen') {
            IconComponent = Home;
          } else if (route.name === 'MassageFriendList') {
            IconComponent = MessageCircle;
          } else if (route.name === 'MyFriendsScreen') {
            IconComponent = UserPlus;
          } else if (route.name === 'UserProfileScreen') {
            IconComponent = User;
          } else {
            IconComponent = Home;
          }

          const activeColor = theme.primary;
          const inactiveColor = isDark ? '#555' : '#A0A0A0';

          return (
            <View style={styles.iconContainer}>
              <IconComponent
                color={focused ? activeColor : inactiveColor}
                size={iconSize}
                strokeWidth={focused ? 2.5 : 2}
              />
              {/* Badge for unread chats */}
              {route.name === 'MassageFriendList' && totalUnread > 0 && (
                <View style={[styles.badgeContainer, { borderColor: theme.surface }]}>
                  <Text style={styles.badgeText}>{totalUnread > 99 ? '99+' : totalUnread}</Text>
                </View>
              )}
              {/* Active Indicator Dot */}
              {focused && <View style={[styles.activeDot, { backgroundColor: activeColor }]} />}
            </View>
          );
        },
      })}
    >
      <Tab.Screen name="MainScreen" component={MainScreen} />
      <Tab.Screen name="MassageFriendList" component={MassageFriendList} />
      <Tab.Screen name="MyFriendsScreen" component={MyFriendsScreen} />
      <Tab.Screen name="UserProfileScreen" component={UserProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 6,
  },
  badgeContainer: {
    position: 'absolute',
    right: -8,
    top: -4,
    backgroundColor: '#FF3B30',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1.5,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  }
});