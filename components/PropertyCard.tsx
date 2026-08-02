import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Property } from '../services/properties';
import { FavoriteButton } from './FavoriteButton';
import { colors, radius, spacing, typography } from '../constants/theme';

type Props = {
  property: Property;
  onPress: () => void;
};

const TYPE_LABELS: Record<string, string> = {
  CHAMBRE: 'Chambre',
  STUDIO: 'Studio',
  COLOCATION: 'Colocation',
  APPARTEMENT: 'Appartement',
};

export function PropertyCard({ property, onPress }: Props) {
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(property.price);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        {property.photos.length > 0 ? (
          <Image source={{ uri: property.photos[0].url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Ionicons name="home-outline" size={36} color={colors.border} />
          </View>
        )}

        <View style={styles.badge}>
          <Ionicons name="pricetag" size={11} color={colors.primary} />
          <Text style={styles.badgeText}>{TYPE_LABELS[property.type] ?? property.type}</Text>
        </View>

        <View style={styles.favoriteOverlay}>
          <FavoriteButton propertyId={property.id} size={18} />
        </View>
      </View>

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={13} color={colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>
            {property.quartier ? `${property.quartier}, ` : ''}{property.city}
          </Text>
        </View>

        <View style={styles.metaRow}>
          {property.rooms != null && (
            <View style={styles.metaItem}>
              <Ionicons name="bed-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.metaText}>{property.rooms}</Text>
            </View>
          )}
          {property.surface != null && (
            <View style={styles.metaItem}>
              <Ionicons name="resize-outline" size={14} color={colors.textSecondary} />
              <Text style={styles.metaText}>{property.surface} m²</Text>
            </View>
          )}
          {property.wifiAvailable && (
            <View style={styles.metaItem}>
              <Ionicons name="wifi-outline" size={14} color={colors.textSecondary} />
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.price}>{formattedPrice} <Text style={styles.priceUnit}>FCFA/mois</Text></Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#1A1A2E',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 170, backgroundColor: colors.background },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  badge: {
    position: 'absolute', top: 12, left: 12,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: radius.full,
  },
  badgeText: { fontSize: 11, fontWeight: '600', color: colors.primary },
  favoriteOverlay: { position: 'absolute', top: 12, right: 12 },
  info: { padding: spacing.md },
  title: { ...typography.h3, color: colors.textPrimary, marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 8 },
  location: { ...typography.caption, color: colors.textSecondary, flex: 1 },
  metaRow: { flexDirection: 'row', gap: 14, marginBottom: 10 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { ...typography.caption, color: colors.textSecondary },
  footer: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingTop: 10,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  price: { fontSize: 17, fontWeight: '700', color: colors.primary },
  priceUnit: { fontSize: 12, fontWeight: '400', color: colors.textSecondary },
});