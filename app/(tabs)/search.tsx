import { useState, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet,
  TouchableOpacity, ScrollView, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getProperties, Property, SearchFilters } from '../../services/properties';
import { PropertyCard } from '../../components/PropertyCard';
import { FilterChip } from '../../components/FilterChip';

const PROPERTY_TYPES = [
  { label: 'Chambre', value: 'CHAMBRE' },
  { label: 'Studio', value: 'STUDIO' },
  { label: 'Colocation', value: 'COLOCATION' },
  { label: 'Appartement', value: 'APPARTEMENT' },
];

export default function SearchScreen() {
  const router = useRouter();
  const [city, setCity] = useState('');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [furnished, setFurnished] = useState(false);
  const [wifiAvailable, setWifiAvailable] = useState(false);
  const [parking, setParking] = useState(false);
  const [results, setResults] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = useCallback(async () => {
    setIsLoading(true);
    setHasSearched(true);
    try {
      const filters: SearchFilters = {
        city: city || undefined,
        type: selectedType || undefined,
        furnished: furnished || undefined,
        wifiAvailable: wifiAvailable || undefined,
        parking: parking || undefined,
      };
      const data = await getProperties(filters);
      setResults(data);
    } catch (error) {
      console.log('Erreur recherche:', error);
    } finally {
      setIsLoading(false);
    }
  }, [city, selectedType, furnished, wifiAvailable, parking]);

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Ville (ex: Dakar)"
          value={city}
          onChangeText={setCity}
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Rechercher</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersRow} contentContainerStyle={styles.filtersContent}>
        {PROPERTY_TYPES.map((t) => (
          <FilterChip
            key={t.value}
            label={t.label}
            active={selectedType === t.value}
            onPress={() => setSelectedType(selectedType === t.value ? null : t.value)}
          />
        ))}
        <FilterChip label="Meublé" active={furnished} onPress={() => setFurnished(!furnished)} />
        <FilterChip label="Wifi" active={wifiAvailable} onPress={() => setWifiAvailable(!wifiAvailable)} />
        <FilterChip label="Parking" active={parking} onPress={() => setParking(!parking)} />
      </ScrollView>

      {isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#5B21B6" />
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onPress={() => router.push(`/property/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            hasSearched ? (
              <View style={styles.centered}>
                <Text style={styles.emptyText}>Aucun résultat pour ces critères</Text>
              </View>
            ) : (
              <View style={styles.centered}>
                <Text style={styles.emptyText}>Lance une recherche pour voir les annonces</Text>
              </View>
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  searchBar: { flexDirection: 'row', padding: 16, gap: 8, backgroundColor: '#fff' },
  input: {
    flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 12, fontSize: 15,
  },
  searchButton: {
    backgroundColor: '#5B21B6', paddingHorizontal: 16,
    borderRadius: 8, justifyContent: 'center',
  },
  searchButtonText: { color: '#fff', fontWeight: '600' },
  filtersRow: { backgroundColor: '#fff', paddingBottom: 12 },
  filtersContent: { paddingHorizontal: 16, gap: 8 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyText: { textAlign: 'center', color: '#999', fontSize: 15 },
  list: { padding: 16 },
});