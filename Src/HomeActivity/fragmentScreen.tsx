import React from "react";
import { View, Text , StyleSheet} from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
// import screens
import { TrainSuggestScreen } from "./trainSuggestScreen";
import { PresentFriendScreen } from "./presentFriendScreen";
import colors from "../Assets/colors";
import { MyFriendsScreen } from "../MyFriendActivity/myFriendScreen";

const Tab = createMaterialTopTabNavigator();

export const Fragment = () => {
    return (
        <Tab.Navigator 
        screenOptions={{
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: '700',
          textTransform: 'none',
        },
        tabBarIndicatorStyle: {
            backgroundColor: colors.white,
        },
      }}
        >
            <Tab.Screen name="TrainSuggestScreen"
             component={TrainSuggestScreen} 
             options={{ tabBarLabel: 'Train Suggestions' }} />
            <Tab.Screen name="PresentFriendScreen"
             component={PresentFriendScreen} 
             options={{ tabBarLabel: 'Present Friends' }} />

        </Tab.Navigator>
    )
}