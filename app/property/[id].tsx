import { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { getPropertyById, Property } from '../../services/properties';

export default function PropertyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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
        <ActivityIndicator size="large" color="#5B21B6" />
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.centered}>
        <Text>Annonce introuvable</Text>
      </View>
    );
  }

  const formattedPrice = new Intl.NumberFormat('fr-FR').format(property.price);

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: property.title }} />

      {property.photos.length > 0 ? (
        <Image source={{ uri: property.photos[0].url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>Pas de photo</Text>
        </View>
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{property.title}</Text>
        <Text style={styles.location}>
          {property.quartier ? `${property.quartier}, ` : ''}{property.city}
        </Text>
        <Text style={styles.price}>{formattedPrice} FCFA / mois</Text>

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{property.description}</Text>

        <Text style={styles.sectionTitle}>Adresse</Text>
        <Text style={styles.description}>{property.address}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  image: { width: '100%', height: 260, backgroundColor: '#eee' },
  placeholder: { justifyContent: 'center', alignItems: 'center' },
  placeholderText: { color: '#999' },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 6 },
  location: { fontSize: 15, color: '#666', marginBottom: 12 },
  price: { fontSize: 20, fontWeight: '700', color: '#5B21B6', marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginTop: 16, marginBottom: 8 },
  description: { fontSize: 14, color: '#444', lineHeight: 20 },
});