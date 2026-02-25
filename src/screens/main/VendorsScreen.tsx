import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { RootState, AppDispatch } from '../../store';
import { fetchTopRatedVendors, searchVendors, clearSearchResults } from '../../store/slices/vendorsSlice';
import { Header } from '../../components/navigation/Header';
import { Card, Button, Badge, Input } from '../../components/ui';
import { VendorCard } from '../../components/VendorCard';
import { VendorMLService } from '../../services/ml';
import { theme } from '../../theme';

type CategoryFilter = 'all' | 'catering' | 'photography' | 'florist' | 'entertainment' | 'venue';

interface MLRankedVendor {
  vendor: any;
  mlScore: any; // VendorMLScore object
}

const VendorsScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { vendors: topRatedVendors, searchResults, loading } = useSelector((state: RootState) => state.vendors);
  
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [showSearch, setShowSearch] = useState(false);
  const [useMLRanking, setUseMLRanking] = useState(false);
  const [mlRanked, setMlRanked] = useState<MLRankedVendor[]>([]);
  const [mlLoading, setMlLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchTopRatedVendors());
  }, []);

  useEffect(() => {
    if (useMLRanking) {
      loadMLRankedVendors();
    }
  }, [useMLRanking, activeCategory]);

  const loadMLRankedVendors = async () => {
    try {
      setMlLoading(true);
      const ranked = await VendorMLService.getMLRankedVendors(
        activeCategory === 'all' ? undefined : activeCategory,
        {},
        { limit: 30 }
      );
      setMlRanked(ranked);
    } catch (error) {
      console.error('Error loading ML ranked vendors:', error);
      setMlRanked([]);
    } finally {
      setMlLoading(false);
    }
  };

  const toggleMLRanking = async () => {
    if (!useMLRanking) {
      setUseMLRanking(true);
    } else {
      setUseMLRanking(false);
      setMlRanked([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchTopRatedVendors());
    if (useMLRanking) {
      await loadMLRankedVendors();
    }
    setRefreshing(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      dispatch(searchVendors(query));
    } else {
      dispatch(clearSearchResults());
    }
  };

  const getDisplayVendors = () => {
    if (useMLRanking && mlRanked.length > 0) {
      return mlRanked.map(item => item.vendor);
    }

    if (searchQuery.trim() && searchResults.length > 0) {
      return searchResults;
    }
    
    if (activeCategory === 'all') {
      return topRatedVendors;
    }
    
    return topRatedVendors.filter(vendor => 
      vendor.category.toLowerCase() === activeCategory.toLowerCase()
    );
  };

  const displayVendors = getDisplayVendors();

  const categories: { key: CategoryFilter; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'all', label: 'All', icon: 'grid-outline' },
    { key: 'catering', label: 'Catering', icon: 'restaurant-outline' },
    { key: 'photography', label: 'Photo', icon: 'camera-outline' },
    { key: 'florist', label: 'Flowers', icon: 'flower-outline' },
    { key: 'entertainment', label: 'Music', icon: 'musical-notes-outline' },
    { key: 'venue', label: 'Venues', icon: 'business-outline' },
  ];

  const renderCategoryButton = (category: typeof categories[0]) => (
    <TouchableOpacity
      key={category.key}
      style={[
        styles.categoryButton,
        activeCategory === category.key && styles.categoryButtonActive,
      ]}
      onPress={() => setActiveCategory(category.key)}
    >
      <Ionicons
        name={category.icon}
        size={20}
        color={activeCategory === category.key ? theme.colors.primary[500] : theme.colors.gray[500]}
      />
      <Text
        style={[
          styles.categoryButtonText,
          activeCategory === category.key && styles.categoryButtonTextActive,
        ]}
      >
        {category.label}
      </Text>
    </TouchableOpacity>
  );

  const renderVendorItem = ({ item, index }: { item: any; index: number }) => {
    const mlScoreObj = useMLRanking && mlRanked[index]?.mlScore;
    const mlScore = mlScoreObj?.finalScore || mlScoreObj;
    return (
      <View>
        {useMLRanking && mlScore && (
          <View style={styles.mlBadgeRow}>
            <View style={styles.mlBadge}>
              <Ionicons name="sparkles" size={12} color={theme.colors.primary[500]} />
              <Text style={styles.mlBadgeText}>🤖 ML Score: {typeof mlScore === 'number' ? mlScore.toFixed(1) : '?'}/10</Text>
            </View>
          </View>
        )}
        <VendorCard
          vendor={item}
          onPress={() => {}}
          onFavorite={() => {}}
          isFavorite={false}
          showDistance={true}
          distance="2.3 km"
        />
      </View>
    );
  };

  const renderEmptyState = () => (
    <Card style={styles.emptyStateCard}>
      <View style={styles.emptyState}>
        <Ionicons 
          name="business-outline" 
          size={64} 
          color={theme.colors.gray[400]} 
        />
        <Text style={styles.emptyStateTitle}>
          {searchQuery ? 'No vendors found' : 'No vendors available'}
        </Text>
        <Text style={styles.emptyStateSubtitle}>
          {searchQuery 
            ? `No vendors match "${searchQuery}" in ${activeCategory === 'all' ? 'any category' : activeCategory}`
            : 'We\'re working on adding more vendors to our platform'
          }
        </Text>
        {searchQuery && (
          <Button
            title="Clear Search"
            variant="outline"
            onPress={() => {
              setSearchQuery('');
              dispatch(clearSearchResults());
            }}
            style={styles.clearButton}
          />
        )}
      </View>
    </Card>
  );

  const renderHeader = () => (
    <View style={styles.headerContent}>
      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <Input
            placeholder="Search vendors..."
            value={searchQuery}
            onChangeText={handleSearch}
            leftIcon="search-outline"
            rightIcon={searchQuery ? "close-outline" : undefined}
            onRightIconPress={() => {
              setSearchQuery('');
              dispatch(clearSearchResults());
            }}
            containerStyle={styles.searchInput}
          />
        </View>
      )}

      {/* ML Ranking Toggle */}
      <View style={styles.mlToggleContainer}>
        <View style={styles.mlToggleLeft}>
          <Text style={styles.mlToggleTitle}>🤖 ML Ranking</Text>
          <Text style={styles.mlToggleSub}>AI-powered vendor scoring</Text>
        </View>
        <TouchableOpacity
          style={[styles.mlToggleBtn, useMLRanking && styles.mlToggleBtnActive]}
          onPress={toggleMLRanking}
          disabled={mlLoading}
        >
          <Text style={[styles.mlToggleBtnText, useMLRanking && styles.mlToggleBtnTextActive]}>
            {mlLoading ? 'Loading…' : useMLRanking ? '✅ ML On' : 'Enable'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View style={styles.categoriesContainer}>
        <Text style={styles.categoriesTitle}>Categories</Text>
        <FlatList
          data={categories}
          renderItem={({ item }) => renderCategoryButton(item)}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <Card style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{displayVendors.length}</Text>
              <Text style={styles.statLabel}>
                {activeCategory === 'all' ? 'Total Vendors' : `${activeCategory} Vendors`}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {displayVendors.filter(v => v.rating >= 4.5).length}
              </Text>
              <Text style={styles.statLabel}>Top Rated</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {displayVendors.filter(v => v.rating >= 4.5).length}
              </Text>
              <Text style={styles.statLabel}>Top Rated</Text>
            </View>
          </View>
        </Card>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header
        title="Vendors"
        subtitle="Discover amazing vendors for your events"
        rightAction={
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => setShowSearch(!showSearch)}
          >
            <Ionicons 
              name={showSearch ? "close" : "search"} 
              size={24} 
              color={theme.colors.text.primary} 
            />
          </TouchableOpacity>
        }
      />

      <FlatList
        data={displayVendors}
        renderItem={renderVendorItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Filter FAB */}
      <TouchableOpacity style={styles.filterFab} activeOpacity={0.8}>
        <Ionicons name="options" size={24} color={theme.colors.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  headerContent: {
    paddingBottom: theme.spacing[4],
  },
  
  searchContainer: {
    paddingHorizontal: theme.spacing[4],
    marginBottom: theme.spacing[4],
  },
  
  searchInput: {
    marginBottom: 0,
  },
  
  categoriesContainer: {
    marginBottom: theme.spacing[4],
  },
  
  categoriesTitle: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[3],
    paddingHorizontal: theme.spacing[4],
  },
  
  categoriesList: {
    paddingHorizontal: theme.spacing[4],
    gap: theme.spacing[2],
  },
  
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    marginRight: theme.spacing[2],
  },
  
  categoryButtonActive: {
    backgroundColor: theme.colors.primary[50],
    borderColor: theme.colors.primary[200],
  },
  
  categoryButtonText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  
  categoryButtonTextActive: {
    color: theme.colors.primary[600],
  },
  
  statsContainer: {
    paddingHorizontal: theme.spacing[4],
  },
  
  statsCard: {
    padding: theme.spacing[4],
  },
  
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  
  statNumber: {
    ...theme.typography.styles.h4,
    color: theme.colors.primary[500],
    marginBottom: theme.spacing[1],
  },
  
  statLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: theme.colors.border.light,
    marginHorizontal: theme.spacing[4],
  },
  
  listContent: {
    paddingHorizontal: theme.spacing[4],
    paddingBottom: theme.spacing[20], // Space for FAB
  },
  
  emptyStateCard: {
    padding: theme.spacing[8],
    marginTop: theme.spacing[8],
  },
  
  emptyState: {
    alignItems: 'center',
  },
  
  emptyStateTitle: {
    ...theme.typography.styles.h5,
    color: theme.colors.text.primary,
    marginTop: theme.spacing[4],
    marginBottom: theme.spacing[2],
    textAlign: 'center',
  },
  
  emptyStateSubtitle: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
    lineHeight: 22,
  },
  
  clearButton: {
    paddingHorizontal: theme.spacing[6],
  },
  
  searchButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[50],
  },
  mlToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    backgroundColor: theme.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  mlToggleLeft: {
    flex: 1,
  },
  mlToggleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing[1],
  },
  mlToggleSub: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  mlToggleBtn: {
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.gray[100],
    borderWidth: 1,
    borderColor: theme.colors.border.light,
  },
  mlToggleBtnActive: {
    backgroundColor: theme.colors.success[50],
    borderColor: theme.colors.success[500],
  },
  mlToggleBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  mlToggleBtnTextActive: {
    color: theme.colors.success[500],
  },
  mlBadgeRow: {
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
  },
  mlBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.borderRadius.sm,
  },
  mlBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: theme.colors.primary[500],
  },
  
  filterFab: {
    position: 'absolute',
    bottom: theme.spacing[6],
    right: theme.spacing[4],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
});

export default VendorsScreen;