import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../contexts/FavoritesContext';
import { colors, radius } from '../constants/theme';

type Props = {
  propertyId: string;
  size?: number;
};

export function FavoriteButton({ propertyId, size = 20 }: Props) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(propertyId);

  return (
    <TouchableOpacity style={styles.button} onPress={() => toggleFavorite(propertyId)}>
      <Ionicons
        name={active ? 'heart' : 'heart-outline'}
        size={size}
        color={active ? colors.danger : colors.textSecondary}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.surface,
    borderRadius: radius.full,
    padding: 8,
    elevation: 3,
    shadowColor: '#1A1A2E',
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
});