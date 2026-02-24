import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../theme';

export const AuthDebugger: React.FC = () => {
  const { user, loading, isAuthenticated, signIn, signUp, signOut } = useAuth();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [showSignup, setShowSignup] = React.useState(false);
  const [actionLoading, setActionLoading] = React.useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      alert('Please enter email and password');
      return;
    }
    setActionLoading(true);
    try {
      await signIn(email, password);
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please check your credentials.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSignup = async () => {
    if (!email || !password || !name) {
      alert('Please enter all fields');
      return;
    }
    setActionLoading(true);
    try {
      await signUp(email, password, name);
    } catch (error) {
      console.error('Signup failed:', error);
      alert('Signup failed. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = async () => {
    setActionLoading(true);
    try {
      await signOut();
      setEmail('');
      setPassword('');
      setName('');
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔐 Authentication</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusItem}>Loading: {loading ? '✅' : '❌'}</Text>
        <Text style={styles.statusItem}>Authenticated: {isAuthenticated ? '✅' : '❌'}</Text>
        <Text style={styles.statusItem}>User: {user ? `✅ ${user.name} (${user.email})` : '❌ No user'}</Text>
      </View>

      {!isAuthenticated ? (
        <>
          <View style={styles.formContainer}>
            {showSignup && (
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            )}
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={styles.button} 
              onPress={showSignup ? handleSignup : handleLogin}
              disabled={actionLoading}
            >
              <Text style={styles.buttonText}>
                {actionLoading ? 'Please wait...' : (showSignup ? 'Sign Up' : 'Login')}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.button, styles.switchButton]} 
              onPress={() => setShowSignup(!showSignup)}
            >
              <Text style={styles.buttonText}>
                {showSignup ? 'Switch to Login' : 'Switch to Sign Up'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.logoutButton]} 
            onPress={handleLogout}
            disabled={actionLoading}
          >
            <Text style={styles.buttonText}>
              {actionLoading ? 'Logging out...' : 'Logout'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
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
  formContainer: {
    width: '100%',
    maxWidth: 300,
    marginBottom: theme.spacing[4],
  },
  input: {
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    marginBottom: theme.spacing[3],
    fontSize: 16,
    color: theme.colors.text.primary,
  },
  buttonContainer: {
    gap: theme.spacing[3],
    marginBottom: theme.spacing[6],
    width: '100%',
    maxWidth: 300,
  },
  button: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  switchButton: {
    backgroundColor: theme.colors.gray[500],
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