import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../theme';

interface VendorDetailScreenProps {
  vendorId: string;
}

const VendorDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  
  const { vendorId } = (route.params as VendorDetailScreenProps) || {};

  const handleContact = () => {
    Alert.alert('Contact Vendor', 'Contact functionality will be available soon!');
  };

  const handleBooking = () => {
    Alert.alert('Book Service', 'Booking functionality will be available soon!');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={[theme.colors.primary[500], theme.colors.primary[600]]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.white} />
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.vendorTitle}>Vendor Details</Text>
            <Text style={styles.vendorSubtitle}>Vendor ID: {vendorId || 'Unknown'}</Text>
          </View>
          
          <TouchableOpacity style={styles.favoriteButton}>
            <Ionicons name="heart-outline" size={24} color={theme.colors.white} />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏪 Vendor Information</Text>
          
          <View style={styles.infoCard}>
            <View style={styles.infoItem}>
              <Ionicons name="business" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.infoText}>Sample Vendor Name</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="location" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.infoText}>Sample Location</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="star" size={20} color={theme.colors.warning[500]} />
              <Text style={styles.infoText}>4.8 ⭐ (120 reviews)</Text>
            </View>
            
            <View style={styles.infoItem}>
              <Ionicons name="pricetag" size={20} color={theme.colors.success[500]} />
              <Text style={styles.infoText}>$$ - Moderate pricing</Text>
            </View>
          </View>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.contactButton} onPress={handleContact}>
              <Ionicons name="call-outline" size={20} color={theme.colors.white} />
              <Text style={styles.buttonText}>Contact</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
              <Ionicons name="calendar-outline" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.bookButtonText}>Book Service</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.comingSoon}>
          <Ionicons name="construct-outline" size={48} color={theme.colors.gray[400]} />
          <Text style={styles.comingSoonTitle}>Coming Soon</Text>
          <Text style={styles.comingSoonText}>
            Full vendor profiles, portfolios, reviews, and booking system will be available soon!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: theme.spacing[4],
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: theme.spacing[2],
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  vendorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.white,
  },
  vendorSubtitle: {
    fontSize: 14,
    color: theme.colors.primary[100],
    marginTop: 4,
  },
  favoriteButton: {
    padding: theme.spacing[2],
  },
  content: {
    flex: 1,
    padding: theme.spacing[4],
  },
  section: {
    marginBottom: theme.spacing[6],
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[4],
    textAlign: 'center',
  },
  infoCard: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    marginBottom: theme.spacing[4],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[3],
  },
  infoText: {
    fontSize: 16,
    color: theme.colors.text.primary,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing[3],
  },
  contactButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[500],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    gap: theme.spacing[2],
  },
  bookButton: {
    flex: 1,
    backgroundColor: theme.colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary[500],
    gap: theme.spacing[2],
  },
  buttonText: {
    color: theme.colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  bookButtonText: {
    color: theme.colors.primary[500],
    fontSize: 16,
    fontWeight: '600',
  },
  comingSoon: {
    alignItems: 'center',
    padding: theme.spacing[8],
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    marginTop: theme.spacing[4],
  },
  comingSoonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    marginTop: theme.spacing[4],
    marginBottom: theme.spacing[2],
  },
  comingSoonText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default VendorDetailScreen;