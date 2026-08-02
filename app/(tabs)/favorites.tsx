import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useFavorites } from '../../contexts/FavoritesContext';
import { PropertyCard } from '../../components/PropertyCard';

export default function FavoritesScreen() {
  const router = useRouter();
  const { favorites } = useFavorites();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes favoris</Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <PropertyCard
            property={item.property}
            onPress={() => router.replace(`/property/${item.property.id}` as any)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyText}>Aucune annonce en favoris pour le moment</Text>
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
  title: { fontSize: 22, fontWeight: '700' },
  list: { padding: 16 },
  emptyText: { textAlign: 'center', color: '#999', fontSize: 15 },
});