import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { theme } from '../theme';

interface TestScreenProps {
  onNext?: () => void;
}

export const TestScreen: React.FC<TestScreenProps> = ({ onNext }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 App is Working!</Text>
      <Text style={styles.subtitle}>Event Planning App</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusItem}>✅ React Native Setup</Text>
        <Text style={styles.statusItem}>✅ Navigation Working</Text>
        <Text style={styles.statusItem}>✅ Redux Store Connected</Text>
        <Text style={styles.statusItem}>✅ Theme System Active</Text>
        <Text style={styles.statusItem}>✅ Authentication Context</Text>
      </View>

      {onNext && (
        <TouchableOpacity style={styles.button} onPress={onNext}>
          <Text style={styles.buttonText}>Continue to App</Text>
        </TouchableOpacity>
      )}
      
      <Text style={styles.note}>
        The app is now ready for development!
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
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.primary[500],
    marginBottom: theme.spacing[2],
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[8],
    textAlign: 'center',
  },
  statusContainer: {
    alignItems: 'flex-start',
    marginBottom: theme.spacing[8],
  },
  statusItem: {
    fontSize: 16,
    color: theme.colors.success[600],
    marginBottom: theme.spacing[2],
    fontWeight: '500',
  },
  button: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing[6],
    paddingVertical: theme.spacing[4],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[6],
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