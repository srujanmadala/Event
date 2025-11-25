import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { theme } from '../../theme';

export const CustomTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const getTabIcon = (routeName: string, focused: boolean) => {
    let iconName: keyof typeof Ionicons.glyphMap;
    
    switch (routeName) {
      case 'Dashboard':
        iconName = focused ? 'home' : 'home-outline';
        break;
      case 'Events':
        iconName = focused ? 'calendar' : 'calendar-outline';
        break;
      case 'Vendors':
        iconName = focused ? 'business' : 'business-outline';
        break;
      case 'Profile':
        iconName = focused ? 'person' : 'person-outline';
        break;
      default:
        iconName = 'help-outline';
    }
    
    return iconName;
  };

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = options.tabBarLabel !== undefined
          ? options.tabBarLabel
          : options.title !== undefined
          ? options.title
          : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tab}
            activeOpacity={0.7}
          >
            <View style={[styles.tabContent, isFocused && styles.tabContentFocused]}>
              <Ionicons
                name={getTabIcon(route.name, isFocused)}
                size={24}
                color={isFocused ? theme.colors.primary[500] : theme.colors.gray[500]}
              />
              <Text
                style={[
                  styles.tabLabel,
                  isFocused ? styles.tabLabelFocused : styles.tabLabelUnfocused,
                ]}
              >
                {label as string}
              </Text>
            </View>
            {isFocused && <View style={styles.indicator} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    paddingBottom: theme.spacing[2],
    paddingTop: theme.spacing[2],
    ...theme.shadows.lg,
  },
  
  tab: {
    flex: 1,
    alignItems: 'center',
    position: 'relative',
  },
  
  tabContent: {
    alignItems: 'center',
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[2],
    borderRadius: theme.borderRadius.lg,
    minWidth: 60,
  },
  
  tabContentFocused: {
    backgroundColor: theme.colors.primary[50],
  },
  
  tabLabel: {
    ...theme.typography.styles.caption,
    marginTop: theme.spacing[1],
    textAlign: 'center',
  },
  
  tabLabelFocused: {
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  tabLabelUnfocused: {
    color: theme.colors.gray[500],
  },
  
  indicator: {
    position: 'absolute',
    bottom: -theme.spacing[2],
    width: 32,
    height: 3,
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.full,
  },
});