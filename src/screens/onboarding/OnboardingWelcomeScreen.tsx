import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button } from '../../components/ui';
import { theme } from '../../theme';

const OnboardingWelcomeScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.emoji}>🎉</Text>
        <Text style={styles.title}>Welcome to EventPro!</Text>
        <Text style={styles.subtitle}>
          Let's personalize your experience to help you plan amazing events
        </Text>
        
        <View style={styles.features}>
          <FeatureItem icon="✨" text="AI-powered recommendations" />
          <FeatureItem icon="📅" text="Smart event planning" />
          <FeatureItem icon="💰" text="Budget management" />
          <FeatureItem icon="🤝" text="Vendor discovery" />
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="Get Started"
          onPress={() => navigation.navigate('OnboardingPreferences' as never)}
          style={styles.button}
        />
        <Button
          title="Skip for Now"
          onPress={() => navigation.navigate('Main' as never)}
          variant="outline"
          style={styles.skipButton}
        />
      </View>
    </View>
  );
};

const FeatureItem: React.FC<{ icon: string; text: string }> = ({ icon, text }) => (
  <View style={styles.featureItem}>
    <Text style={styles.featureIcon}>{icon}</Text>
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    flex: 1,
    padding: theme.spacing[6],
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 80,
    marginBottom: theme.spacing[6],
  },
  title: {
    ...theme.typography.styles.h1,
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginBottom: theme.spacing[4],
  },
  subtitle: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[8],
  },
  features: {
    width: '100%',
    gap: theme.spacing[4],
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
  },
  featureIcon: {
    fontSize: 24,
  },
  featureText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
  },
  footer: {
    padding: theme.spacing[6],
    gap: theme.spacing[3],
  },
  button: {
    width: '100%',
  },
  skipButton: {
    width: '100%',
  },
});

export default OnboardingWelcomeScreen;
