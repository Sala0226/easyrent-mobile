import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createProperty } from '../../services/properties';
import { FilterChip } from '../../components/FilterChip';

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
            router.push(`/property/${newProperty.id}`);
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
      <TextInput style={styles.input} value={title} onChangeText={setTitle} placeholder="Studio meublé à Sacré-Cœur" />

      <Text style={styles.label}>Description *</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={description}
        onChangeText={setDescription}
        placeholder="Décris le logement..."
        multiline
        numberOfLines={4}
      />

      <Text style={styles.label}>Adresse *</Text>
      <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Rue 10 x Rue 15" />

      <Text style={styles.label}>Ville *</Text>
      <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="Dakar" />

      <Text style={styles.label}>Quartier</Text>
      <TextInput style={styles.input} value={quartier} onChangeText={setQuartier} placeholder="Sacré-Cœur" />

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
        keyboardType="numeric"
      />

      <Text style={styles.label}>Surface (m²)</Text>
      <TextInput
        style={styles.input}
        value={surface}
        onChangeText={setSurface}
        placeholder="25"
        keyboardType="numeric"
      />

      <Text style={styles.sectionTitle}>Équipements</Text>

      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Meublé</Text>
        <Switch value={furnished} onValueChange={setFurnished} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Wifi disponible</Text>
        <Switch value={wifiAvailable} onValueChange={setWifiAvailable} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Eau incluse</Text>
        <Switch value={waterIncluded} onValueChange={setWaterIncluded} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Électricité incluse</Text>
        <Switch value={electricityIncluded} onValueChange={setElectricityIncluded} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Parking</Text>
        <Switch value={parking} onValueChange={setParking} />
      </View>

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting}>
        <Text style={styles.submitText}>{isSubmitting ? 'Publication...' : 'Publier l\'annonce'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 60 },
  header: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 14, marginBottom: 6, color: '#333' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 12, fontSize: 15,
  },
  textArea: { height: 90, textAlignVertical: 'top' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  switchLabel: { fontSize: 15 },
  submitButton: {
    backgroundColor: '#5B21B6', padding: 16, borderRadius: 8,
    alignItems: 'center', marginTop: 28,
  },
  submitText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});