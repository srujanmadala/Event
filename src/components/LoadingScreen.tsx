import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';

export const LoadingScreen: React.FC = () => {
  return (
    <LinearGradient
      colors={[theme.colors.primary[500], theme.colors.primary[600]]}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <View style={styles.logoCircle}>
            <Ionicons name="calendar" size={48} color={theme.colors.white} />
          </View>
          <Text style={styles.appName}>EventPro</Text>
          <Text style={styles.tagline}>AI-Powered Event Planning</Text>
        </View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.white} />
          <Text style={styles.loadingText}>Loading your events...</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[6],
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing[12],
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
  loadingContainer: {
    alignItems: 'center',
    gap: theme.spacing[4],
  },
  loadingText: {
    ...theme.typography.styles.body1,
    color: theme.colors.primary[100],
    textAlign: 'center',
  },
});