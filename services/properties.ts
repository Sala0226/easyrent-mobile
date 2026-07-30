import { api } from './api';

export type Property = {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  quartier?: string;
  type: string;
  price: number;
  surface?: number;
  rooms?: number;
  furnished: boolean;
  wifiAvailable: boolean;
  parking: boolean;
  photos: { id: string; url: string }[];
  createdAt: string;
};

export type SearchFilters = {
  city?: string;
  quartier?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  furnished?: boolean;
  wifiAvailable?: boolean;
  parking?: boolean;
};

export type CreatePropertyInput = {
  title: string;
  description: string;
  address: string;
  city: string;
  quartier?: string;
  type: string;
  price: number;
  surface?: number;
  rooms?: number;
  furnished?: boolean;
  waterIncluded?: boolean;
  electricityIncluded?: boolean;
  wifiAvailable?: boolean;
  parking?: boolean;
  airConditioning?: boolean;
  petsAllowed?: boolean;
};

export async function createProperty(data: CreatePropertyInput): Promise<Property> {
  const response = await api.post('/properties', data);
  return response.data;
}

export async function getProperties(filters?: SearchFilters): Promise<Property[]> {
  const response = await api.get('/properties', { params: filters });
  return response.data;
}

export async function getPropertyById(id: string): Promise<Property> {
  const response = await api.get(`/properties/${id}`);
  return response.data;
}