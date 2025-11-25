import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../theme';

export const AuthDebugger: React.FC = () => {
  const { user, loading, isAuthenticated, signIn, signOut } = useAuth();

  const handleTestLogin = async () => {
    try {
      await signIn('test@example.com', 'password123');
    } catch (error) {
      console.error('Test login failed:', error);
    }
  };

  const handleTestLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Test logout failed:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔍 Auth Debugger</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusItem}>Loading: {loading ? '✅' : '❌'}</Text>
        <Text style={styles.statusItem}>Authenticated: {isAuthenticated ? '✅' : '❌'}</Text>
        <Text style={styles.statusItem}>User: {user ? `✅ ${user.name} (${user.email})` : '❌ No user'}</Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleTestLogin}>
          <Text style={styles.buttonText}>Test Login</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={handleTestLogout}>
          <Text style={styles.buttonText}>Test Logout</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.note}>
        Use this to test the authentication flow
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[6],
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary[500],
    marginBottom: theme.spacing[6],
    textAlign: 'center',
  },
  statusContainer: {
    alignItems: 'flex-start',
    marginBottom: theme.spacing[8],
    backgroundColor: theme.colors.white,
    padding: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    minWidth: 300,
  },
  statusItem: {
    fontSize: 16,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[2],
    fontWeight: '500',
  },
  buttonContainer: {
    gap: theme.spacing[3],
    marginBottom: theme.spacing[6],
  },
  button: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    minWidth: 200,
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: theme.colors.error[500],
  },
  buttonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  note: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});