import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Property } from '../services/properties';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  property: Property;
  onPress: () => void;
  isFavorite?: boolean;
};

export function PropertyCard({ property, onPress }: Props) {
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(property.price);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.imageContainer}>
        {property.photos.length > 0 ? (
          <Image source={{ uri: property.photos[0].url }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.placeholder]}>
            <Text style={styles.placeholderText}>Pas de photo</Text>
          </View>
        )}
        <View style={styles.favoriteOverlay}>
          <FavoriteButton propertyId={property.id} />
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>
        <Text style={styles.location}>{property.quartier ? `${property.quartier}, ` : ''}{property.city}</Text>
        <Text style={styles.price}>{formattedPrice} FCFA / mois</Text>
        <View style={styles.tags}>
          <Text style={styles.tag}>{property.type}</Text>
          {property.furnished && <Text style={styles.tag}>Meublé</Text>}
          {property.wifiAvailable && <Text style={styles.tag}>Wifi</Text>}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 160, backgroundColor: '#eee' },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#999' },
  favoriteOverlay: { position: 'absolute', top: 10, right: 10 },
  info: { padding: 12 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  location: { fontSize: 13, color: '#666', marginBottom: 6 },
  price: { fontSize: 16, fontWeight: '700', color: '#5B21B6', marginBottom: 8 },
  tags: { flexDirection: 'row', gap: 6 },
  tag: {
    fontSize: 11,
    backgroundColor: '#F3E8FF',
    color: '#5B21B6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
});