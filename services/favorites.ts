import { api } from './api';
import { Property } from './properties';

export type Favorite = {
  id: string;
  userId: string;
  propertyId: string;
  createdAt: string;
  property: Property;
};

export async function getFavorites(): Promise<Favorite[]> {
  const response = await api.get('/favorites');
  return response.data;
}

export async function addFavorite(propertyId: string): Promise<void> {
  await api.post(`/favorites/${propertyId}`);
}

export async function removeFavorite(propertyId: string): Promise<void> {
  await api.delete(`/favorites/${propertyId}`);
}