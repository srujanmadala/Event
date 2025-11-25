import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../components/ui';
import { theme } from '../../theme';

const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[theme.colors.primary[500], theme.colors.primary[600]]}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Logo/Icon */}
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="calendar" size={48} color={theme.colors.white} />
            </View>
            <Text style={styles.appName}>EventPro</Text>
            <Text style={styles.tagline}>AI-Powered Event Planning</Text>
          </View>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <View style={styles.feature}>
              <Ionicons name="star" size={24} color={theme.colors.primary[100]} />
              <Text style={styles.featureText}>Smart AI Assistant</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="people" size={24} color={theme.colors.primary[100]} />
              <Text style={styles.featureText}>Vendor Marketplace</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="wallet" size={24} color={theme.colors.primary[100]} />
              <Text style={styles.featureText}>Budget Management</Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            <Button
              title="Get Started"
              onPress={() => navigation.navigate('Register' as never)}
              style={styles.primaryButton}
              textStyle={styles.primaryButtonText}
            />
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => navigation.navigate('Login' as never)}
            >
              <Text style={styles.secondaryButtonText}>
                Already have an account? Sign In
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing[6],
    justifyContent: 'space-between',
    paddingTop: theme.spacing[12],
    paddingBottom: theme.spacing[8],
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: theme.spacing[8],
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.primary[400],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  appName: {
    ...theme.typography.styles.h2,
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.bold,
    marginBottom: theme.spacing[2],
  },
  tagline: {
    ...theme.typography.styles.body1,
    color: theme.colors.primary[100],
    textAlign: 'center',
  },
  featuresContainer: {
    alignItems: 'center',
    gap: theme.spacing[4],
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  featureText: {
    ...theme.typography.styles.body1,
    color: theme.colors.primary[100],
    fontWeight: theme.typography.fontWeight.medium,
  },
  buttonContainer: {
    gap: theme.spacing[4],
  },
  primaryButton: {
    backgroundColor: theme.colors.white,
    paddingVertical: theme.spacing[4],
  },
  primaryButtonText: {
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeight.bold,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
  },
  secondaryButtonText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[100],
    textDecorationLine: 'underline',
  },
});

export default WelcomeScreen;