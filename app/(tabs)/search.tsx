import { useState, useCallback } from 'react';
import {
  View, Text, TextInput, FlatList, StyleSheet,
  TouchableOpacity, ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProperties, Property, SearchFilters } from '../../services/properties';
import { PropertyCard } from '../../components/PropertyCard';
import { FilterChip } from '../../components/FilterChip';
import { colors, radius, spacing } from '../../constants/theme';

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
        city: city.trim() || undefined,
        type: selectedType || undefined,
        furnished: furnished ? true : undefined,
        wifiAvailable: wifiAvailable ? true : undefined,
        parking: parking ? true : undefined,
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
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header Bleu Style EasyHome */}
        <View style={styles.header}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Rechercher une ville, un quartier..."
              placeholderTextColor={colors.textSecondary}
              value={city}
              onChangeText={setCity}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Filtrer</Text>
          </TouchableOpacity>
        </View>

        {/* Ligne des filtres horizontaux */}
<View style={styles.filtersRow}>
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
        </View>

        {/* Liste des résultats */}
        {isLoading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <FlatList
            data={results}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <PropertyCard
                property={item}
                onPress={() => router.replace(`/property/${item.id}` as any)}
              />
            )}
            ListEmptyComponent={
              hasSearched ? (
                <View style={styles.centered}>
                  <Ionicons name="search-outline" size={40} color={colors.border} />
                  <Text style={styles.emptyText}>Aucun résultat pour ces critères</Text>
                </View>
              ) : (
                <View style={styles.centered}>
                  <Ionicons name="options-outline" size={40} color={colors.border} />
                  <Text style={styles.emptyText}>Lance une recherche pour voir les annonces</Text>
                </View>
              )
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.primary },
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    height: '100%',
  },
  searchButton: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    height: 48,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filtersRow: {
    backgroundColor: colors.surface,
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchButtonText: { color: colors.primary, fontWeight: '600', fontSize: 14 },
  filtersWrapper: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filtersContent: { 
    paddingHorizontal: spacing.md, 
    paddingRight: 24,
    gap: spacing.sm, 
    alignItems: 'center',
  },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 10 },
  emptyText: { textAlign: 'center', color: colors.textSecondary, fontSize: 14 },
  list: { padding: spacing.md, paddingBottom: spacing.xl },
});