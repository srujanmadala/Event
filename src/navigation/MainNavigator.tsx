import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import DashboardScreen from '../screens/main/DashboardScreen';
import EventsScreen from '../screens/main/EventsScreen';
import VendorsScreen from '../screens/main/VendorsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import CreateEventScreen from '../screens/events/CreateEventScreen';
import EventDetailScreen from '../screens/events/EventDetailScreen';
import CalendarDetailScreen from '../screens/events/CalendarDetailScreen';
import VendorDetailScreen from '../screens/vendors/VendorDetailScreen';
import BudgetPlanningScreen from '../screens/budget/BudgetPlanningScreen';
import { NotificationsScreen } from '../screens/notifications/NotificationsScreen';
import { AddOccasionScreen } from '../screens/notifications/AddOccasionScreen';
import { EditOccasionScreen } from '../screens/notifications/EditOccasionScreen';
import GiftRecommendationsScreen from '../screens/gifts/GiftRecommendationsScreen';
import PersonalizedGiftScreen from '../screens/gifts/PersonalizedGiftScreen';
import { CustomTabBar } from '../components/navigation/TabBar';
import { FloatingChatButton } from '../components/chat/FloatingChatButton';
import { NavigationParamList } from '../types';

const Tab = createBottomTabNavigator<NavigationParamList>();
const Stack = createStackNavigator();

const TabNavigator = () => (
  <Tab.Navigator
    tabBar={(props) => <CustomTabBar {...props} />}
    screenOptions={{
      headerShown: false,
    }}
  >
    <Tab.Screen 
      name="Dashboard" 
      component={DashboardScreen}
      options={{
        tabBarLabel: 'Home',
      }}
    />
    <Tab.Screen 
      name="Events" 
      component={EventsScreen}
      options={{
        tabBarLabel: 'Events',
      }}
    />
    <Tab.Screen 
      name="Vendors" 
      component={VendorsScreen}
      options={{
        tabBarLabel: 'Vendors',
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{
        tabBarLabel: 'Profile',
      }}
    />
  </Tab.Navigator>
);

export const MainNavigator: React.FC = () => {
  return (
    <>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="CreateEvent" component={CreateEventScreen} />
        <Stack.Screen name="EventDetail" component={EventDetailScreen} />
        <Stack.Screen name="CalendarDetail" component={CalendarDetailScreen} />
        <Stack.Screen name="VendorDetail" component={VendorDetailScreen} />
        <Stack.Screen name="BudgetPlanning" component={BudgetPlanningScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="AddOccasion" component={AddOccasionScreen} />
        <Stack.Screen name="EditOccasion" component={EditOccasionScreen} />
        <Stack.Screen name="GiftRecommendations" component={GiftRecommendationsScreen} />
        <Stack.Screen name="PersonalizedGift" component={PersonalizedGiftScreen} />
        <Stack.Screen 
          name="Chat" 
          component={ChatScreen}
          options={{
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
      
      {/* Floating Chat Button - appears on all screens */}
      <FloatingChatButton />
    </>
  );
};