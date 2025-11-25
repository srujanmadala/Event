import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input } from '../../components/ui';
import { theme } from '../../theme';

const PhoneLoginScreen: React.FC = () => {
  const navigation = useNavigation();
  const { signInWithPhone, verifyPhoneOtp } = useAuth();
  
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const formatPhoneNumber = (text: string) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/\D/g, '');
    
    // Format as +1 (XXX) XXX-XXXX for US numbers
    if (cleaned.length <= 10) {
      return cleaned;
    }
    
    return cleaned.slice(0, 11);
  };

  const handleSendOtp = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    // Basic phone validation
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      Alert.alert('Error', 'Please enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      // Format phone with country code
      const formattedPhone = cleanPhone.startsWith('1') ? `+${cleanPhone}` : `+1${cleanPhone}`;
      await signInWithPhone(formattedPhone);
      setOtpSent(true);
      Alert.alert('Success', 'OTP sent to your phone number');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      Alert.alert('Error', 'Please enter the OTP');
      return;
    }

    if (otp.length !== 6) {
      Alert.alert('Error', 'OTP must be 6 digits');
      return;
    }

    setLoading(true);
    try {
      const cleanPhone = phone.replace(/\D/g, '');
      const formattedPhone = cleanPhone.startsWith('1') ? `+${cleanPhone}` : `+1${cleanPhone}`;
      await verifyPhoneOtp(formattedPhone, otp);
      // Navigation will be handled by auth context
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setOtp('');
    await handleSendOtp();
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header
        title="Phone Login"
        showBack
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.formContainer}>
          <Text style={styles.subtitle}>
            {otpSent 
              ? 'Enter the verification code sent to your phone'
              : 'Sign in with your phone number'
            }
          </Text>
          
          <Card style={styles.formCard}>
            {!otpSent ? (
              <>
                <Input
                  label="Phone Number"
                  value={phone}
                  onChangeText={(text) => setPhone(formatPhoneNumber(text))}
                  placeholder="+1 (555) 123-4567"
                  keyboardType="phone-pad"
                  leftIcon="call-outline"
                  maxLength={15}
                />
                
                <Button
                  title="Send OTP"
                  onPress={handleSendOtp}
                  loading={loading}
                  style={styles.button}
                />
              </>
            ) : (
              <>
                <View style={styles.phoneDisplay}>
                  <Text style={styles.phoneLabel}>Phone Number</Text>
                  <Text style={styles.phoneNumber}>{phone}</Text>
                  <TouchableOpacity onPress={() => setOtpSent(false)}>
                    <Text style={styles.changePhone}>Change</Text>
                  </TouchableOpacity>
                </View>

                <Input
                  label="Verification Code"
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="Enter 6-digit code"
                  keyboardType="number-pad"
                  leftIcon="keypad-outline"
                  maxLength={6}
                  autoFocus
                />
                
                <Button
                  title="Verify & Sign In"
                  onPress={handleVerifyOtp}
                  loading={loading}
                  style={styles.button}
                />

                <TouchableOpacity 
                  style={styles.resendContainer}
                  onPress={handleResendOtp}
                  disabled={loading}
                >
                  <Text style={styles.resendText}>
                    Didn't receive the code? <Text style={styles.resendLink}>Resend</Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </Card>
          
          {/* Back to Login */}
          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Want to use email instead? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
              <Text style={styles.loginLink}>Sign In with Email</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  },
  formContainer: {
    padding: theme.spacing[6],
  },
  subtitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
  },
  formCard: {
    gap: theme.spacing[4],
    marginBottom: theme.spacing[6],
  },
  phoneDisplay: {
    padding: theme.spacing[4],
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing[2],
  },
  phoneLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  phoneNumber: {
    ...theme.typography.styles.h3,
    color: theme.colors.text.primary,
  },
  changePhone: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
  button: {
    marginTop: theme.spacing[2],
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: theme.spacing[2],
  },
  resendText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  resendLink: {
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.medium,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
  },
  loginLink: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.bold,
  },
});

export default PhoneLoginScreen;
