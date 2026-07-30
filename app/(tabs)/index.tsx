import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { getProperties, Property } from '../../services/properties';
import { PropertyCard } from '../../components/PropertyCard';
import { useAuth } from '../../contexts/AuthContext';

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadProperties = useCallback(async () => {
    try {
      const data = await getProperties();
      setProperties(data);
    } catch (error) {
      console.log('Erreur chargement annonces:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

useFocusEffect(
    useCallback(() => {
      loadProperties();
    }, [loadProperties])
  );

  function handleRefresh() {
    setIsRefreshing(true);
    loadProperties();
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5B21B6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Bonjour {user?.name} 👋</Text>
        <Text style={styles.subtitle}>Trouve ton logement idéal</Text>
      </View>

      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={() => router.push(`/property/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyText}>Aucune annonce disponible pour le moment</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  header: { padding: 20, paddingTop: 40, backgroundColor: '#fff' },
  greeting: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 4 },
  list: { padding: 16 },
  emptyText: { textAlign: 'center', color: '#999', fontSize: 15 },
});