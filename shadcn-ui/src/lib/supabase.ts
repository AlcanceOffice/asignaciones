import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vfskdjigdxszsofklaxd.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmc2tkamlnZHhzenNvZmtsYXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MTc2MzcsImV4cCI6MjA3MDM5MzYzN30.Ojv960ZU7YW9MfFqRq6UIqydIEW-Epk3i8jg6SKzSIo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

interface Coordinates {
  lat: number;
  lng: number;
}

const coordinatesCache: Record<string, Coordinates | null> = {};

// Función para obtener coordenadas usando Nominatim (OpenStreetMap)
export async function getCoordinates(location: string): Promise<Coordinates | null> {
  if (coordinatesCache[location] !== undefined) {
    return coordinatesCache[location];
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(location)},España&format=json&limit=1`,
      {
        headers: {
          'User-Agent': 'HalterofiliaCVApp/1.0'
        }
      }
    );
    
    const data = await response.json();
    
    if (data && data.length > 0) {
      const coords = {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon)
      };
      coordinatesCache[location] = coords;
      return coords;
    }
    
    coordinatesCache[location] = null;
    return null;
  } catch (error) {
    console.error(`Error obteniendo coordenadas para ${location}:`, error);
    coordinatesCache[location] = null;
    return null;
  }
}

// Función para calcular distancia usando fórmula de Haversine
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLon = toRad(coord2.lng - coord1.lng);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance);
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function getDistanceColor(km: number): string {
  if (km < 25) return 'green';
  if (km < 50) return 'blue';
  if (km < 75) return 'orange';
  return 'red';
}

export function getDistanceIcon(km: number): string {
  if (km < 25) return '🟢';
  if (km < 50) return '🔵';
  if (km < 75) return '🟠';
  return '🔴';
}