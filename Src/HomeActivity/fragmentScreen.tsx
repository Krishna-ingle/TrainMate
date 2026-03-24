import React from "react";
import { StyleSheet } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { TrainSuggestScreen } from "./trainSuggestScreen";
import { PresentFriendScreen } from "./presentFriendScreen";
import { useTheme } from "../Context/ThemeContext";

const Tab = createMaterialTopTabNavigator();

export const Fragment = () => {
    const { theme, isDark } = useTheme();

    return (
        <Tab.Navigator 
            screenOptions={{
                tabBarActiveTintColor: theme.primary,
                tabBarInactiveTintColor: theme.textSecondary,
                tabBarLabelStyle: {
                    fontSize: 13,
                    fontWeight: '700',
                    textTransform: 'none',
                },
                tabBarIndicatorStyle: {
                    backgroundColor: theme.primary,
                },
                tabBarStyle: {
                    backgroundColor: theme.surface,
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                },
            }}
        >
            <Tab.Screen name="TrainSuggestScreen"
                component={TrainSuggestScreen} 
                options={{ tabBarLabel: 'Trains' }} 
            />
            <Tab.Screen name="PresentFriendScreen"
                component={PresentFriendScreen} 
                options={{ tabBarLabel: 'Present Friends' }} 
            />
        </Tab.Navigator>
    );
}