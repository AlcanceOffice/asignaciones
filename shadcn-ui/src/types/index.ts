export interface Juez {
  id: string;
  display_name: string;
  poblacion: string;
  estado_licencia: boolean;
  'estado-juez': boolean;
  disponible: boolean;
  categoria_juez: string;
  genero: string;
  asignaciones: number;
  distancia_km?: number;
  distancia_num?: number;
  coords?: {
    lat: number;
    lng: number;
  };
}

export interface Campeonato {
  id: string;
  nombre: string;
  sede: string;
  fecha?: string;
}

export interface SearchFilters {
  campeonatoId: string;
  numJueces: number;
  genero: 'Masculino' | 'Femenino' | 'Indiferente';
  categoria: 'Primera' | 'Segunda' | 'Internacional 1' | 'Internacional 2' | 'Indiferente';
}

export interface Stats {
  total: number;
  activos: number;
  disponibles: number;
  actualizados: number;
}