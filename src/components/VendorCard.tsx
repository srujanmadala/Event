import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Badge, Avatar } from './ui';
import { theme } from '../theme';
import { Vendor } from '../types';

interface VendorCardProps {
  vendor: Vendor;
  onPress?: () => void;
  onFavorite?: () => void;
  isFavorite?: boolean;
  showDistance?: boolean;
  distance?: string;
}

export const VendorCard: React.FC<VendorCardProps> = ({
  vendor,
  onPress,
  onFavorite,
  isFavorite = false,
  showDistance = false,
  distance,
}) => {
  const renderStars = (rating: number) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <Ionicons key={i} name="star" size={12} color={theme.colors.warning[500]} />
      );
    }

    if (hasHalfStar) {
      stars.push(
        <Ionicons key="half" name="star-half" size={12} color={theme.colors.warning[500]} />
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <Ionicons key={`empty-${i}`} name="star-outline" size={12} color={theme.colors.gray[300]} />
      );
    }

    return stars;
  };

  const getPriceRangeColor = (priceRange: string) => {
    switch (priceRange?.toLowerCase()) {
      case 'low':
        return theme.colors.success[500];
      case 'medium':
        return theme.colors.warning[500];
      case 'high':
        return theme.colors.error[500];
      default:
        return theme.colors.gray[500];
    }
  };

  const getPriceRangeSymbol = (priceRange: string) => {
    switch (priceRange?.toLowerCase()) {
      case 'low':
        return '$';
      case 'medium':
        return '$$';
      case 'high':
        return '$$$';
      default:
        return '?';
    }
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={styles.vendorInfo}>
            <Avatar
              name={vendor.name}
              size="md"
              backgroundColor={theme.colors.primary[100]}
              textColor={theme.colors.primary[600]}
            />
            <View style={styles.nameContainer}>
              <View style={styles.titleRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {vendor.name}
                </Text>
                {vendor.verified && (
                  <Ionicons name="checkmark-circle" size={16} color={theme.colors.success[500]} />
                )}
              </View>
              <Text style={styles.category}>{vendor.category}</Text>
            </View>
          </View>

          <TouchableOpacity onPress={onFavorite} style={styles.favoriteButton}>
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={20}
              color={isFavorite ? theme.colors.error[500] : theme.colors.gray[400]}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {renderStars(vendor.rating)}
            </View>
            <Text style={styles.ratingText}>
              {vendor.rating.toFixed(1)} ({vendor.review_count})
            </Text>
          </View>

          {vendor.location && (
            <View style={styles.locationContainer}>
              <Ionicons name="location-outline" size={14} color={theme.colors.gray[500]} />
              <Text style={styles.locationText} numberOfLines={1}>
                {vendor.location}
              </Text>
              {showDistance && distance && (
                <Text style={styles.distanceText}>• {distance}</Text>
              )}
            </View>
          )}

          {vendor.tags && vendor.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              {vendor.tags.slice(0, 3).map((tag, index) => (
                <Badge key={index} variant="primary" size="sm">
                  {tag}
                </Badge>
              ))}
              {vendor.tags.length > 3 && (
                <Text style={styles.moreTagsText}>+{vendor.tags.length - 3}</Text>
              )}
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <Text
              style={[
                styles.priceRange,
                { color: getPriceRangeColor(vendor.price_range || '') }
              ]}
            >
              {getPriceRangeSymbol(vendor.price_range || '')}
            </Text>
            <Text style={styles.priceLabel}>
              {vendor.price_range || 'Price not set'}
            </Text>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.contactButton}>
              <Ionicons name="call-outline" size={16} color={theme.colors.primary[500]} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.messageButton}>
              <Ionicons name="chatbubble-outline" size={16} color={theme.colors.primary[500]} />
            </TouchableOpacity>
          </View>
        </View>

        {vendor.portfolio && Array.isArray(vendor.portfolio) && vendor.portfolio.length > 0 && (
          <View style={styles.portfolioPreview}>
            <Text style={styles.portfolioLabel}>Portfolio</Text>
            <View style={styles.portfolioImages}>
              {vendor.portfolio.slice(0, 3).map((item: any, index: number) => (
                <View key={index} style={styles.portfolioImage}>
                  {item.image_url ? (
                    <Image source={{ uri: item.image_url }} style={styles.portfolioImageContent} />
                  ) : (
                    <View style={styles.portfolioPlaceholder}>
                      <Ionicons name="image-outline" size={16} color={theme.colors.gray[400]} />
                    </View>
                  )}
                </View>
              ))}
              {vendor.portfolio.length > 3 && (
                <View style={styles.moreImagesIndicator}>
                  <Text style={styles.moreImagesText}>+{vendor.portfolio.length - 3}</Text>
                </View>
              )}
            </View>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: theme.spacing[4],
  },
  
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[3],
  },
  
  vendorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: theme.spacing[3],
  },
  
  nameContainer: {
    flex: 1,
  },
  
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  name: {
    ...theme.typography.styles.h6,
    color: theme.colors.text.primary,
    flex: 1,
  },
  
  category: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
    marginTop: theme.spacing[1],
  },
  
  favoriteButton: {
    padding: theme.spacing[1],
  },
  
  content: {
    marginBottom: theme.spacing[3],
  },
  
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[2],
  },
  
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  
  ratingText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    marginBottom: theme.spacing[2],
  },
  
  locationText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.secondary,
    flex: 1,
  },
  
  distanceText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  tagsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
    flexWrap: 'wrap',
  },
  
  moreTagsText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
  },
  
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[1],
  },
  
  priceRange: {
    ...theme.typography.styles.body1,
    fontWeight: theme.typography.fontWeight.bold,
  },
  
  priceLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    textTransform: 'capitalize',
  },
  
  actionButtons: {
    flexDirection: 'row',
    gap: theme.spacing[2],
  },
  
  contactButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary[50],
  },
  
  messageButton: {
    padding: theme.spacing[2],
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.primary[50],
  },
  
  portfolioPreview: {
    marginTop: theme.spacing[3],
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  
  portfolioLabel: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing[2],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  portfolioImages: {
    flexDirection: 'row',
    gap: theme.spacing[2],
  },
  
  portfolioImage: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  
  portfolioImageContent: {
    width: '100%',
    height: '100%',
  },
  
  portfolioPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  moreImagesIndicator: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  moreImagesText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});