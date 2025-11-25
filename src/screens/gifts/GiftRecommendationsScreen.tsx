import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Input } from '../../components/ui';
import { GiftRecommendationService, GiftRecommendation } from '../../services/giftRecommendationService';
import { useAuth } from '../../contexts/AuthContext';
import { theme } from '../../theme';

interface RouteParams {
  occasionType?: string;
  budget?: number;
  eventId?: string;
}

const GiftRecommendationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const { occasionType = 'birthday', budget = 100, eventId } = (route.params as RouteParams) || {};

  const [gifts, setGifts] = useState<GiftRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGifts, setSelectedGifts] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadGiftRecommendations();
  }, [occasionType, budget]);

  const loadGiftRecommendations = async () => {
    setLoading(true);
    try {
      const recommendations = await GiftRecommendationService.getGiftRecommendations(
        occasionType,
        budget
      );
      setGifts(recommendations);
    } catch (error) {
      Alert.alert('Error', 'Failed to load gift recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      const results = await GiftRecommendationService.searchGifts(query, budget);
      setGifts(results);
    } else {
      loadGiftRecommendations();
    }
  };

  const toggleGiftSelection = (giftId: string) => {
    const newSelection = new Set(selectedGifts);
    if (newSelection.has(giftId)) {
      newSelection.delete(giftId);
    } else {
      newSelection.add(giftId);
    }
    setSelectedGifts(newSelection);
  };

  const handleAddToChecklist = () => {
    if (selectedGifts.size === 0) {
      Alert.alert('No Selection', 'Please select at least one gift to add to checklist');
      return;
    }

    Alert.alert(
      'Success',
      `Added ${selectedGifts.size} gift${selectedGifts.size > 1 ? 's' : ''} to event checklist!`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const renderGiftCard = ({ item }: { item: GiftRecommendation }) => {
    const isSelected = selectedGifts.has(item.id);

    return (
      <TouchableOpacity
        style={[styles.giftCard, isSelected && styles.giftCardSelected]}
        onPress={() => toggleGiftSelection(item.id)}
        activeOpacity={0.7}
      >
        <Card style={styles.giftCardContent}>
          {/* Gift Image Placeholder */}
          <View style={styles.giftImageContainer}>
            <Ionicons name="gift" size={48} color={theme.colors.primary[500]} />
          </View>

          {/* Gift Info */}
          <View style={styles.giftInfo}>
            <View style={styles.giftHeader}>
              <Text style={styles.giftName} numberOfLines={2}>
                {item.name}
              </Text>
              {isSelected && (
                <Ionicons name="checkmark-circle" size={24} color={theme.colors.success[500]} />
              )}
            </View>

            <Text style={styles.giftDescription} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.giftMeta}>
              <View style={styles.giftCategory}>
                <Ionicons name="pricetag-outline" size={14} color={theme.colors.text.secondary} />
                <Text style={styles.giftCategoryText}>{item.category}</Text>
              </View>

              <View style={styles.giftRating}>
                <Ionicons name="star" size={14} color={theme.colors.warning[500]} />
                <Text style={styles.giftRatingText}>{item.rating}</Text>
              </View>
            </View>

            <View style={styles.giftFooter}>
              <Text style={styles.giftPrice}>${item.price}</Text>
              <Text style={styles.giftVendor}>by {item.vendor}</Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={20} color={theme.colors.primary[500]} />
          <Text style={styles.infoText}>
            {occasionType.charAt(0).toUpperCase() + occasionType.slice(1)} Gifts
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="wallet-outline" size={20} color={theme.colors.primary[500]} />
          <Text style={styles.infoText}>Budget: ${budget}</Text>
        </View>
      </View>

      <Input
        placeholder="Search gifts..."
        value={searchQuery}
        onChangeText={handleSearch}
        leftIcon="search-outline"
        rightIcon={searchQuery ? "close-outline" : undefined}
        onRightIconPress={() => handleSearch('')}
        containerStyle={styles.searchInput}
      />

      <Text style={styles.sectionTitle}>
        🎁 AI-Recommended Gifts ({gifts.length})
      </Text>
    </View>
  );

  const renderEmpty = () => (
    <Card style={styles.emptyCard}>
      <Ionicons name="gift-outline" size={64} color={theme.colors.gray[400]} />
      <Text style={styles.emptyText}>No gifts found</Text>
      <Text style={styles.emptySubtext}>
        Try adjusting your search or budget
      </Text>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Gift Recommendations"
        subtitle="AI-powered gift suggestions"
        showBack
        onBackPress={() => navigation.goBack()}
      />

      <FlatList
        data={gifts}
        renderItem={renderGiftCard}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!loading ? renderEmpty : null}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {selectedGifts.size > 0 && (
        <View style={styles.footer}>
          <View style={styles.footerInfo}>
            <Text style={styles.footerText}>
              {selectedGifts.size} gift{selectedGifts.size > 1 ? 's' : ''} selected
            </Text>
            <Text style={styles.footerSubtext}>
              Total: ${Array.from(selectedGifts).reduce((sum, id) => {
                const gift = gifts.find(g => g.id === id);
                return sum + (gift?.price || 0);
              }, 0)}
            </Text>
          </View>
          <Button
            title="Add to Checklist"
            onPress={handleAddToChecklist}
            style={styles.addButton}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  headerContent: {
    padding: theme.spacing[4],
  },
  infoCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: theme.spacing[4],
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing[4],
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  infoText: {
    ...theme.typography.styles.body2,
    color: theme.colors.primary[700],
    fontWeight: theme.typography.fontWeight.medium,
  },
  searchInput: {
    marginBottom: theme.spacing[4],
  },
  sectionTitle: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
  },
  listContent: {
    paddingBottom: theme.spacing[20],
  },
  giftCard: {
    marginHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[3],
  },
  giftCardSelected: {
    transform: [{ scale: 0.98 }],
  },
  giftCardContent: {
    flexDirection: 'row',
    padding: theme.spacing[4],
  },
  giftImageContainer: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary[50],
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  giftInfo: {
    flex: 1,
  },
  giftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[2],
  },
  giftName: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    flex: 1,
    marginRight: theme.spacing[2],
  },
  giftDescription: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[3],
    lineHeight: 18,
  },
  giftMeta: {
    flexDirection: 'row',
    gap: theme.spacing[4],
    marginBottom: theme.spacing[3],
  },
  giftCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  giftCategoryText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  giftRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  giftRatingText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  giftFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  giftPrice: {
    ...theme.typography.styles.h5,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeight.bold,
  },
  giftVendor: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  emptyCard: {
    alignItems: 'center',
    padding: theme.spacing[8],
    margin: theme.spacing[4],
  },
  emptyText: {
    ...theme.typography.styles.h5,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[4],
  },
  emptySubtext: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    marginTop: theme.spacing[2],
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing[4],
    backgroundColor: theme.colors.white,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    ...theme.shadows.lg,
  },
  footerInfo: {
    flex: 1,
  },
  footerText: {
    ...theme.typography.styles.body1,
    color: theme.colors.text.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  footerSubtext: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  addButton: {
    paddingHorizontal: theme.spacing[6],
  },
});

export default GiftRecommendationsScreen;
