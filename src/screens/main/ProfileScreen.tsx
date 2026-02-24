import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Avatar, Badge } from '../../components/ui';
import { theme } from '../../theme';

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  onPress: () => void;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  variant?: 'default' | 'danger';
}

const MenuItem: React.FC<MenuItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  rightElement,
  showChevron = true,
  variant = 'default',
}) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.menuItemLeft}>
      <View style={[styles.menuItemIcon, variant === 'danger' && styles.menuItemIconDanger]}>
        <Ionicons
          name={icon}
          size={20}
          color={variant === 'danger' ? theme.colors.error[500] : theme.colors.primary[500]}
        />
      </View>
      <View style={styles.menuItemContent}>
        <Text style={[styles.menuItemTitle, variant === 'danger' && styles.menuItemTitleDanger]}>
          {title}
        </Text>
        {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
      </View>
    </View>
    <View style={styles.menuItemRight}>
      {rightElement}
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color={theme.colors.gray[400]} />
      )}
    </View>
  </TouchableOpacity>
);

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation();
  const { user, signOut } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to sign out');
            }
          },
        },
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            // Implement account deletion
            Alert.alert('Feature Coming Soon', 'Account deletion will be available in a future update.');
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.container}>
      <Header
        title="Profile"
        rightAction={
          <TouchableOpacity 
            style={styles.editButton}
            onPress={() => Alert.alert('Edit Profile', 'Profile editing feature coming soon!')}
          >
            <Ionicons name="create-outline" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        }
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <LinearGradient
          colors={[theme.colors.primary[500], theme.colors.primary[600]]}
          style={styles.profileHeader}
        >
          <Avatar
            name={user?.user_metadata?.name || user?.email || 'User'}
            size="xl"
            backgroundColor={theme.colors.white}
            textColor={theme.colors.primary[500]}
          />
          <Text style={styles.userName}>
            {user?.user_metadata?.name || 'User'}
          </Text>
          <Text style={styles.userEmail}>{user?.email}</Text>
          
          {/* <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>12</Text>
              <Text style={styles.statLabel}>Events</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>8</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>4.9</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View> */}
        </LinearGradient>

        {/* Quick Actions */}
        <Card style={styles.quickActionsCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickAction}
              onPress={() => (navigation as any).navigate('Events')}
            >
              <Ionicons name="calendar-outline" size={24} color={theme.colors.primary[500]} />
              <Text style={styles.quickActionText}>My Events</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAction}
              onPress={() => (navigation as any).navigate('Vendors')}
            >
              <Ionicons name="heart-outline" size={24} color={theme.colors.error[500]} />
              <Text style={styles.quickActionText}>Favorites</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAction}
              onPress={() => (navigation as any).navigate('Notifications')}
            >
              <Ionicons name="time-outline" size={24} color={theme.colors.warning[500]} />
              <Text style={styles.quickActionText}>History</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.quickAction}
              onPress={() => Alert.alert('Share', 'Share feature coming soon!')}
            >
              <Ionicons name="share-outline" size={24} color={theme.colors.success[500]} />
              <Text style={styles.quickActionText}>Share</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Account Settings */}
        <Card style={styles.menuCard}>
          <Text style={styles.sectionTitle}>Account</Text>
          <MenuItem
            icon="person-outline"
            title="Edit Profile"
            subtitle="Update your personal information"
            onPress={() => Alert.alert('Edit Profile', 'Profile editing feature coming soon!')}
          />
          <MenuItem
            icon="notifications-outline"
            title="Notifications"
            subtitle="Manage your notification preferences"
            onPress={() => {}}
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.primary[200] }}
                thumbColor={notificationsEnabled ? theme.colors.primary[500] : theme.colors.gray[400]}
              />
            }
            showChevron={false}
          />
          <MenuItem
            icon="shield-outline"
            title="Privacy & Security"
            subtitle="Manage your privacy settings"
            onPress={() => {}}
          />
          <MenuItem
            icon="finger-print-outline"
            title="Biometric Login"
            subtitle="Use fingerprint or face ID"
            onPress={() => {}}
            rightElement={
              <Switch
                value={biometricEnabled}
                onValueChange={setBiometricEnabled}
                trackColor={{ false: theme.colors.gray[300], true: theme.colors.primary[200] }}
                thumbColor={biometricEnabled ? theme.colors.primary[500] : theme.colors.gray[400]}
              />
            }
            showChevron={false}
          />
        </Card>

        {/* App Settings */}
        <Card style={styles.menuCard}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <MenuItem
            icon="language-outline"
            title="Language"
            subtitle="English"
            onPress={() => {}}
          />
          <MenuItem
            icon="moon-outline"
            title="Dark Mode"
            subtitle="Coming soon"
            onPress={() => {}}
            rightElement={<Badge variant="secondary" size="sm">Soon</Badge>}
            showChevron={false}
          />
          <MenuItem
            icon="location-outline"
            title="Location Services"
            subtitle="Help us find nearby vendors"
            onPress={() => {}}
          />
        </Card>

        {/* Support */}
        <Card style={styles.menuCard}>
          <Text style={styles.sectionTitle}>Support</Text>
          <MenuItem
            icon="help-circle-outline"
            title="Help Center"
            subtitle="Get help and support"
            onPress={() => {}}
          />
          <MenuItem
            icon="chatbubble-outline"
            title="Contact Us"
            subtitle="Send us a message"
            onPress={() => {}}
          />
          <MenuItem
            icon="star-outline"
            title="Rate App"
            subtitle="Share your feedback"
            onPress={() => {}}
          />
          <MenuItem
            icon="information-circle-outline"
            title="About"
            subtitle="Version 1.0.0"
            onPress={() => {}}
          />
        </Card>

        {/* Danger Zone */}
        <Card style={styles.menuCard}>
          <Text style={styles.sectionTitle}>Account Actions</Text>
          <MenuItem
            icon="log-out-outline"
            title="Sign Out"
            onPress={handleSignOut}
            variant="danger"
            showChevron={false}
          />
          <MenuItem
            icon="trash-outline"
            title="Delete Account"
            subtitle="Permanently delete your account"
            onPress={handleDeleteAccount}
            variant="danger"
            showChevron={false}
          />
        </Card>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  content: {
    flex: 1,
  },
  
  profileHeader: {
    alignItems: 'center',
    padding: theme.spacing[8],
    marginHorizontal: theme.spacing[4],
    marginTop: theme.spacing[4],
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.lg,
  },
  
  userName: {
    ...theme.typography.styles.h4,
    color: theme.colors.white,
    marginTop: theme.spacing[4],
  },
  
  userEmail: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[100],
    marginTop: theme.spacing[1],
  },
  
  profileStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: theme.spacing[6],
    paddingTop: theme.spacing[4],
    borderTopWidth: 1,
    borderTopColor: theme.colors.primary[400],
  },
  
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  
  statNumber: {
    ...theme.typography.styles.h5,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.bold,
  },
  
  statLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.primary[100],
    marginTop: theme.spacing[1],
  },
  
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: theme.colors.primary[400],
    marginHorizontal: theme.spacing[4],
  },
  
  editButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[50],
  },
  
  quickActionsCard: {
    margin: theme.spacing[4],
    marginTop: theme.spacing[6],
  },
  
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing[4],
  },
  
  quickAction: {
    alignItems: 'center',
    flex: 1,
  },
  
  quickActionText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[2],
    textAlign: 'center',
  },
  
  menuCard: {
    marginHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[4],
    padding: 0,
  },
  
  sectionTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    padding: theme.spacing[4],
    paddingBottom: theme.spacing[2],
  },
  
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  menuItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  
  menuItemIconDanger: {
    backgroundColor: theme.colors.error[50],
  },
  
  menuItemContent: {
    flex: 1,
  },
  
  menuItemTitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  menuItemTitleDanger: {
    color: theme.colors.error[500],
  },
  
  menuItemSubtitle: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[1],
  },
  
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  
  bottomSpacing: {
    height: theme.spacing[8],
  },
});

export default ProfileScreen;