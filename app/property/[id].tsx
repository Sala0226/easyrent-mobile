import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getPropertyById, Property } from '../../services/properties';
import { useAuth } from '../../contexts/AuthContext';
import { FavoriteButton } from '../../components/FavoriteButton';
import { colors } from '../../constants/theme';


export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getPropertyById(id);
        setProperty(data);
      } catch (error) {
        console.log('Erreur chargement annonce:', error);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Annonce introuvable</Text>
      </View>
    );
  }

  const isOwner = user?.id === property.ownerId;
  const formattedPrice = new Intl.NumberFormat('fr-FR').format(property.price);

  return (
    <View style={styles.mainContainer}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Stack.Screen
  options={{
    title: property.title,
    headerLeft: () => (
  <TouchableOpacity
    onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
    style={{ paddingHorizontal: 8 }}
  >
    <Ionicons name="arrow-back" size={22} color={colors.primary} />
  </TouchableOpacity>
),
    headerRight: isOwner
      ? () => (
          <TouchableOpacity
            onPress={() => router.replace(`/property/edit/${property.id}` as any)}
            style={{ paddingHorizontal: 8 }}
          >
            <Ionicons name="create-outline" size={22} color={colors.primary} />
          </TouchableOpacity>
        )
      : undefined,
  }}
/>

        {/* Image principale avec le bouton favori */}
        <View style={styles.imageContainer}>
          {property.photos.length > 0 ? (
            <Image source={{ uri: property.photos[0].url }} style={styles.image} />
          ) : (
            <View style={[styles.image, styles.placeholder]}>
              <Text style={styles.placeholderText}>Pas de photo</Text>
            </View>
          )}
          <View style={styles.favoriteWrapper}>
            <FavoriteButton propertyId={property.id} />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{property.title}</Text>
          <Text style={styles.location}>
            {property.quartier ? `${property.quartier}, ` : ''}{property.city}
          </Text>
          <Text style={styles.price}>{formattedPrice} FCFA <Text style={styles.period}>/ mois</Text></Text>

          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{property.description}</Text>

          <Text style={styles.sectionTitle}>Adresse</Text>
          <Text style={styles.description}>{property.address}</Text>

          {/* Section Home Features (inspirée du design) */}
          <Text style={styles.sectionTitle}>Équipements</Text>
          <View style={styles.featuresGrid}>
            <View style={styles.featureItem}>
              <Ionicons name="snow-outline" size={20} color={colors.primary} />
              <View>
                <Text style={styles.featureName}>Climatisation</Text>
                <Text style={styles.featureStatus}>Disponible</Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="wifi-outline" size={20} color={colors.primary} />
              <View>
                <Text style={styles.featureName}>Connexion Wifi</Text>
                <Text style={styles.featureStatus}>{property.wifiAvailable ? 'Inclus' : 'Non disponible'}</Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="car-outline" size={20} color={colors.primary} />
              <View>
                <Text style={styles.featureName}>Parking</Text>
                <Text style={styles.featureStatus}>{property.parking ? 'Privé' : 'Non disponible'}</Text>
              </View>
            </View>

            <View style={styles.featureItem}>
              <Ionicons name="bed-outline" size={20} color={colors.primary} />
              <View>
                <Text style={styles.featureName}>Meublé</Text>
                <Text style={styles.featureStatus}>{property.furnished ? 'Oui' : 'Non'}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Barre fixe en bas inspirée du design (Hôte + Bouton Chat) */}
      <View style={styles.footerBar}>
        <View style={styles.hostInfo}>
          <View style={styles.hostAvatar}>
            <Ionicons name="person" size={18} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.hostLabel}>Propriétaire</Text>
            <Text style={styles.hostName}>Contact direct</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => Alert.alert("Contact", "Fonctionnalité de messagerie bientôt disponible !")}
        >
          <Text style={styles.chatButtonText}>Discuter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  scrollContent: { paddingBottom: 100 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  errorText: { color: colors.textSecondary, fontSize: 15 },
  imageContainer: { position: 'relative', width: '100%', height: 260 },
  image: { width: '100%', height: '100%', backgroundColor: colors.border },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: colors.textSecondary },
  favoriteWrapper: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: colors.surface,
    borderRadius: 999,
    padding: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  content: { padding: 20 },
  title: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 6 },
  location: { fontSize: 15, color: colors.textSecondary, marginBottom: 12 },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary, marginBottom: 20 },
  period: { fontSize: 13, fontWeight: '400', color: colors.textSecondary },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary, marginTop: 16, marginBottom: 10 },
  description: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },

  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  featureItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureName: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
  featureStatus: { fontSize: 11, color: colors.textSecondary },

  footerBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hostAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hostLabel: { fontSize: 11, color: colors.textSecondary },
  hostName: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  chatButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  chatButtonText: { color: colors.textOnPrimary, fontWeight: '600', fontSize: 14 },
});