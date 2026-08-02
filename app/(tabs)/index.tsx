import { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getProperties, Property } from '../../services/properties';
import { PropertyCard } from '../../components/PropertyCard';
import { useAuth } from '../../contexts/AuthContext';
import { colors, radius, spacing, typography } from '../../constants/theme';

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

  return (
    <View style={styles.container}>
      <FlatList
        data={properties}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.hi}>Bonjour</Text>
                <Text style={styles.name}>{user?.name} 👋</Text>
              </View>
              <TouchableOpacity style={styles.bellButton}>
                <Ionicons name="notifications-outline" size={20} color={colors.textOnPrimary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.headline}>Trouve le logement{'\n'}qui te correspond</Text>

            <TouchableOpacity style={styles.searchBar} onPress={() => router.push('/(tabs)/search')}>
              <Ionicons name="search" size={18} color={colors.textSecondary} />
              <Text style={styles.searchPlaceholder}>Rechercher une ville, un quartier...</Text>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Annonces récentes</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
                <Text style={styles.seeAll}>Voir tout</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <PropertyCard
              property={item}
              onPress={() => router.replace(`/property/${item.id}` as any)}
            />
          </View>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : (
            <View style={styles.centered}>
              <Ionicons name="home-outline" size={40} color={colors.border} />
              <Text style={styles.emptyText}>Aucune annonce disponible pour le moment</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    padding: spacing.lg,
    paddingTop: 56,
    paddingBottom: spacing.lg,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  hi: { color: colors.primaryLight, fontSize: 13 },
  name: { color: colors.textOnPrimary, fontSize: 18, fontWeight: '700', marginTop: 2 },
  bellButton: {
    width: 38, height: 38, borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
  },
  headline: { ...typography.h1, color: colors.textOnPrimary, marginTop: spacing.lg, lineHeight: 34 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    marginTop: spacing.lg,
  },
  searchPlaceholder: { color: colors.textSecondary, fontSize: 14 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: spacing.lg,
  },
  sectionTitle: { color: colors.textOnPrimary, fontSize: 15, fontWeight: '600' },
  seeAll: { color: colors.primaryLight, fontSize: 13, fontWeight: '600' },
  list: { paddingBottom: spacing.xl },
  cardWrapper: { paddingHorizontal: spacing.md, paddingTop: spacing.md },
  centered: { alignItems: 'center', marginTop: 60, gap: 10 },
  emptyText: { color: colors.textSecondary, fontSize: 14 },
});