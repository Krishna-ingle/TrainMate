import React from "react";
import { View, Platform, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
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
import colors from "../Assets/colors";

const Tab = createBottomTabNavigator();

export const BottomTabs: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="MainScreen"
      screenOptions={({ route }) => ({
        // 1. Hide the default header to use our custom Uber header
        headerShown: false,
        tabBarShowLabel: false,
        
        // 2. Ola/Uber style Tab Bar styling
        tabBarStyle: {
          backgroundColor: colors.white,
          height: Platform.OS === 'ios' ? 88 : 65,
          paddingBottom: Platform.OS === 'ios' ? 30 : 10,
          borderTopWidth: 0,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
        },

        // 3. Custom Icon rendering with active dot indicator
        tabBarIcon: ({ focused }) => {
          let IconComponent;
          const iconSize = 26;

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

          return (
            <View style={styles.iconContainer}>
              <IconComponent
                color={focused ? colors.primaryDark : '#A0A0A0'}
                size={iconSize}
                strokeWidth={focused ? 2.5 : 2}
              />
              {/* Active Indicator Dot */}
              {focused && <View style={styles.activeDot} />}
            </View>
          );
        },
      })}
    >
      <Tab.Screen 
        name="MainScreen" 
        component={MainScreen} 
      />
      <Tab.Screen 
        name="MassageFriendList" 
        component={MassageFriendList} 
      />
      <Tab.Screen 
        name="MyFriendsScreen" 
        component={MyFriendsScreen} 
      />
      <Tab.Screen 
        name="UserProfileScreen" 
        component={UserProfileScreen} 
      />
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
    backgroundColor: colors.primaryDark,
    marginTop: 4,
  }
});