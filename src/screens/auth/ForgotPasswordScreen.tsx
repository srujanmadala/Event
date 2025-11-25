import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input } from '../../components/ui';
import { theme } from '../../theme';

const ForgotPasswordScreen: React.FC = () => {
  const navigation = useNavigation();
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleResetPassword = async () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email);
      
      setEmailSent(true);
      Alert.alert(
        'Email Sent!',
        'If an account with this email exists, you will receive password reset instructions.',
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Header
          title="Check Your Email"
          showBack
          onBackPress={() => navigation.goBack()}
        />
        
        <View style={styles.content}>
          <Card style={styles.successCard}>
            <View style={styles.successContent}>
              <Text style={styles.successTitle}>Email Sent!</Text>
              <Text style={styles.successMessage}>
                We've sent password reset instructions to {email}
              </Text>
              <Text style={styles.successSubtext}>
                Check your email and follow the link to reset your password. 
                Don't forget to check your spam folder.
              </Text>
              
              <Button
                title="Back to Login"
                onPress={() => navigation.navigate('Login' as never)}
                style={styles.backButton}
              />
            </View>
          </Card>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title="Reset Password"
        showBack
        onBackPress={() => navigation.goBack()}
      />
      
      <View style={styles.content}>
        <View style={styles.formContainer}>
          <Text style={styles.subtitle}>
            Enter your email address and we'll send you instructions to reset your password.
          </Text>
          
          <Card style={styles.formCard}>
            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              leftIcon="mail-outline"
            />
            
            <Button
              title="Send Reset Instructions"
              onPress={handleResetPassword}
              loading={loading}
              style={styles.resetButton}
            />
          </Card>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  content: {
    flex: 1,
    padding: theme.spacing[6],
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  subtitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
    lineHeight: 24,
  },
  formCard: {
    gap: theme.spacing[4],
  },
  resetButton: {
    marginTop: theme.spacing[4],
  },
  successCard: {
    marginTop: theme.spacing[12],
  },
  successContent: {
    alignItems: 'center',
    gap: theme.spacing[4],
  },
  successTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.success[500],
    fontWeight: theme.typography.fontWeight.bold,
  },
  successMessage: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    textAlign: 'center',
    fontWeight: theme.typography.fontWeight.medium,
  },
  successSubtext: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  backButton: {
    marginTop: theme.spacing[4],
    minWidth: 200,
  },
});

export default ForgotPasswordScreen;