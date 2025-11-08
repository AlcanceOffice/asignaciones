# Sistema de Asignación de Jueces - Web Version

## Objetivo
Crear una aplicación web moderna para la asignación inteligente de jueces de halterofilia, conectada a Supabase.

## Estructura de Archivos (Máximo 8 archivos)

### 1. **src/lib/supabase.ts**
- Cliente de Supabase configurado
- Funciones para cargar jueces y campeonatos
- Cálculo de distancias con geolocalización

### 2. **src/types/index.ts**
- Tipos TypeScript para Juez, Campeonato, Filtros

### 3. **src/components/StatsCards.tsx**
- Tarjetas de estadísticas (Total jueces, Licencias activas, Disponibles)

### 4. **src/components/SearchFilters.tsx**
- Formulario de búsqueda con selectores de campeonato, género, categoría, número de jueces

### 5. **src/components/ResultsTable.tsx**
- Tabla de resultados con jueces seleccionados
- Tabs para vista de tabla y mapa

### 6. **src/components/Sidebar.tsx**
- Barra lateral con logos e información

### 7. **src/pages/Index.tsx**
- Página principal que integra todos los componentes
- Lógica de filtrado y selección de jueces

### 8. **index.html**
- Actualizar título y favicon

## Funcionalidades Principales

1. ✅ Cargar datos desde Supabase (jueces y campeonatos)
2. ✅ Filtrar jueces por: disponibilidad, licencia activa, género, categoría
3. ✅ Calcular distancias desde población del juez hasta sede del campeonato
4. ✅ Ordenar por distancia y número de asignaciones
5. ✅ Mostrar resultados en tabla interactiva
6. ✅ Mostrar estadísticas de selección
7. ✅ Vista de mapa con enlaces a Google Maps
8. ✅ Diseño responsive y profesional

## Configuración de Supabase
- URL: https://vfskdjigdxszsofklaxd.supabase.co
- Key: (anon key del archivo Python)
- Tablas: datosUsuario, campeonatos

## Estado
- [ ] Configuración de Supabase
- [ ] Tipos TypeScript
- [ ] Componentes UI
- [ ] Lógica de filtrado
- [ ] Integración completa
- [ ] Testing y ajustes finales