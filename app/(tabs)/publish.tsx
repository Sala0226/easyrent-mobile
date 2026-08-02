import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createProperty } from '../../services/properties';
import { FilterChip } from '../../components/FilterChip';
import { colors, radius, spacing, typography } from '../../constants/theme';

const PROPERTY_TYPES = [
  { label: 'Chambre', value: 'CHAMBRE' },
  { label: 'Studio', value: 'STUDIO' },
  { label: 'Colocation', value: 'COLOCATION' },
  { label: 'Appartement', value: 'APPARTEMENT' },
];

export default function PublishScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [quartier, setQuartier] = useState('');
  const [type, setType] = useState('STUDIO');
  const [price, setPrice] = useState('');
  const [surface, setSurface] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [wifiAvailable, setWifiAvailable] = useState(false);
  const [waterIncluded, setWaterIncluded] = useState(false);
  const [electricityIncluded, setElectricityIncluded] = useState(false);
  const [parking, setParking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (!title || !description || !address || !city || !price) {
      Alert.alert('Erreur', 'Merci de remplir tous les champs obligatoires');
      return;
    }

    setIsSubmitting(true);
    try {
      const newProperty = await createProperty({
        title,
        description,
        address,
        city,
        quartier: quartier || undefined,
        type,
        price: parseFloat(price),
        surface: surface ? parseFloat(surface) : undefined,
        furnished,
        wifiAvailable,
        waterIncluded,
        electricityIncluded,
        parking,
      });

      Alert.alert('Succès', 'Annonce publiée avec succès', [
        {
          text: 'Voir l\'annonce',
          onPress: () => {
            resetForm();
            router.replace(`/property/${newProperty.id}` as any);
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Erreur', error.response?.data?.message || 'Publication impossible');
    } finally {
      setIsSubmitting(false);
    }
  }

  function resetForm() {
    setTitle('');
    setDescription('');
    setAddress('');
    setCity('');
    setQuartier('');
    setType('STUDIO');
    setPrice('');
    setSurface('');
    setFurnished(false);
    setWifiAvailable(false);
    setWaterIncluded(false);
    setElectricityIncluded(false);
    setParking(false);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Publier une annonce</Text>

      <Text style={styles.label}>Titre *</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Studio meublé à Sacré-Cœur" placeholderTextColor={colors.textSecondary} />

      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Décris le logement..."
        placeholderTextColor={colors.textSecondary}
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Adresse *</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Rue 10 x Rue 15" placeholderTextColor={colors.textSecondary} />

      <Text style={styles.label}>Ville *</Text>
      <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="Dakar" placeholderTextColor={colors.textSecondary} />

      <Text style={styles.label}>Quartier</Text>
      <TextInput style={styles.input} value={quartier} onChangeText={setQuartier} placeholder="Sacré-Cœur" placeholderTextColor={colors.textSecondary} />

      <Text style={styles.label}>Type de logement *</Text>
      <View style={styles.chipsRow}>
        {PROPERTY_TYPES.map((t) => (
          <FilterChip
            key={t.value}
            label={t.label}
            active={type === t.value}
            onPress={() => setType(t.value)}
          />
        ))}
      </View>

      <Text style={styles.label}>Prix mensuel (FCFA) *</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        placeholder="150000"
        placeholderTextColor={colors.textSecondary}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Surface (m²)</Text>
      <TextInput
        style={styles.input}
        value={surface}
        onChangeText={setSurface}
        placeholder="25"
        placeholderTextColor={colors.textSecondary}
        keyboardType="numeric"
      />

      <Text style={styles.sectionTitle}>Équipements</Text>

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Meublé</Text>
        <Switch
          value={furnished}
          onValueChange={setFurnished}
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Wifi disponible</Text>
        <Switch
          value={wifiAvailable}
          onValueChange={setWifiAvailable}
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Eau incluse</Text>
        <Switch
          value={waterIncluded}
          onValueChange={setWaterIncluded}
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Électricité incluse</Text>
        <Switch
          value={electricityIncluded}
          onValueChange={setElectricityIncluded}
          trackColor={{ true: colors.primary }}
        />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Parking</Text>
        <Switch
          value={parking}
          onValueChange={setParking}
          trackColor={{ true: colors.primary }}
        />
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting} activeOpacity={0.8}>
        <Text style={styles.submitText}>{isSubmitting ? 'Publication...' : 'Publier l\'annonce'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingTop: spacing.xl * 2, paddingBottom: spacing.xl * 2 },
  header: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.lg },
  label: { ...typography.body, fontWeight: '600', marginTop: spacing.md, marginBottom: spacing.xs, color: colors.textPrimary },
  sectionTitle: { ...typography.h3, color: colors.textPrimary, marginTop: spacing.xl, marginBottom: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 15,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  switchLabel: { ...typography.body, color: colors.textPrimary },
  submitButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    marginTop: spacing.xl,
    elevation: 2,
  },
  submitText: { color: colors.textOnPrimary, fontWeight: '600', fontSize: 16 },
});