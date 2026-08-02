import { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, Image, StyleSheet,
  Alert, ScrollView, ActivityIndicator, TextInput,
} from 'react-native';
import { useLocalSearchParams, router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import {
  getPropertyById, updateProperty, deletePropertyPhoto,
  addPropertyPhoto, deleteProperty, Property,
} from '../../../services/properties';
import { uploadImageToCloudinary } from '../../../services/upload';
import { FilterChip } from '../../../components/FilterChip';

const PROPERTY_TYPES = [
  { label: 'Chambre', value: 'CHAMBRE' },
  { label: 'Studio', value: 'STUDIO' },
  { label: 'Colocation', value: 'COLOCATION' },
  { label: 'Appartement', value: 'APPARTEMENT' },
];

export default function EditPropertyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([]);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [type, setType] = useState('STUDIO');
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadProperty();
  }, [id]);

  async function loadProperty() {
    try {
      const data = await getPropertyById(id);
      setProperty(data);
      setPhotos(data.photos || []);
      setTitle(data.title);
      setPrice(String(data.price));
      setType(data.type);
    } catch (error) {
      Alert.alert('Erreur', "Impossible de charger l'annonce");
    } finally {
      setIsLoading(false);
    }
  }

  async function handlePickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission refusée', "L'accès à la galerie est nécessaire pour ajouter des photos");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (result.canceled || !result.assets?.length) return;

    setIsUploading(true);
    try {
      const url = await uploadImageToCloudinary(result.assets[0].uri);
      await addPropertyPhoto(id, url);
      await loadProperty(); // recharge pour avoir la vraie liste depuis le backend
    } catch (error) {
      Alert.alert('Erreur', "Échec de l'ajout de la photo");
    } finally {
      setIsUploading(false);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    try {
      await deletePropertyPhoto(photoId);
      setPhotos((prev) => prev.filter((photo) => photo.id !== photoId));
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de supprimer cette photo');
    }
  }

  async function handleSave() {
  if (!title || !price) {
    Alert.alert('Erreur', 'Le titre et le prix sont obligatoires');
    return;
  }
  setIsSaving(true);
  try {
    await updateProperty(id, { title, price: parseFloat(price), type });
    Alert.alert('Succès', 'Annonce mise à jour', [
      { text: 'OK', onPress: () => router.replace(`/property/${id}` as any) },
    ]);
  } catch (error) {
    Alert.alert('Erreur', 'Impossible de mettre à jour l\'annonce');
  } finally {
    setIsSaving(false);
  }
}

  function handleDeleteProperty() {
    Alert.alert(
      'Supprimer l\'annonce',
      'Cette action est irréversible. Confirmer la suppression ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProperty(id);
              router.replace('/(tabs)');
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer cette annonce');
            }
          },
        },
      ]
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#5B21B6" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      <Stack.Screen
  options={{
    headerShown: true,
    title: 'Modifier l\'annonce',
   headerLeft: () => (
  <TouchableOpacity onPress={() => router.replace(`/property/${id}` as any)} style={{ paddingHorizontal: 8 }}>
    <Ionicons name="arrow-back" size={22} color="#1A1A2E" />
  </TouchableOpacity>
),
  }}
/>
    
      <Text style={styles.label}>Photos</Text>
      <View style={styles.photosGrid}>
        {photos.map((photo) => (
          <View key={photo.id} style={styles.imageWrapper}>
            <Image source={{ uri: photo.url }} style={styles.image} />
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeletePhoto(photo.id)}
            >
              <Ionicons name="trash" size={14} color="#fff" />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={styles.addPhotoButton}
          onPress={handlePickImage}
          disabled={isUploading}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="#5B21B6" />
          ) : (
            <>
              <Ionicons name="add" size={28} color="#5B21B6" />
              <Text style={styles.addPhotoText}>Ajouter</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.label}>Titre</Text>
      <TextInput style={styles.input} value={title} onChangeText={setTitle} />

      <Text style={styles.label}>Prix (FCFA)</Text>
      <TextInput
        style={styles.input}
        value={price}
        onChangeText={setPrice}
        keyboardType="numeric"
      />

      <Text style={styles.label}>Type de logement</Text>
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

      <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={isSaving}>
        <Text style={styles.saveText}>{isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deletePropertyButton} onPress={handleDeleteProperty}>
        <Text style={styles.deletePropertyText}>Supprimer l'annonce</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingTop: 50, paddingBottom: 60 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginTop: 16, marginBottom: 8, color: '#333' },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  imageWrapper: { position: 'relative' },
  image: { width: 90, height: 90, borderRadius: 8 },
  deleteButton: {
    position: 'absolute', top: 4, right: 4, backgroundColor: 'rgba(220, 38, 38, 0.85)',
    borderRadius: 12, width: 22, height: 22, justifyContent: 'center', alignItems: 'center',
  },
  addPhotoButton: {
    width: 90, height: 90, borderRadius: 8, borderWidth: 1.5,
    borderColor: '#5B21B6', borderStyle: 'dashed',
    justifyContent: 'center', alignItems: 'center',
  },
  addPhotoText: { fontSize: 11, color: '#5B21B6', marginTop: 2 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 8,
    padding: 12, fontSize: 15,
  },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  saveButton: {
    backgroundColor: '#5B21B6', padding: 16, borderRadius: 8,
    alignItems: 'center', marginTop: 28,
  },
  saveText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  deletePropertyButton: { alignItems: 'center', marginTop: 16, padding: 12 },
  deletePropertyText: { color: '#DC2626', fontWeight: '600' },
});