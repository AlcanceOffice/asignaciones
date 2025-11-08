import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import StatsCards from '@/components/StatsCards';
import SearchFilters from '@/components/SearchFilters';
import ResultsTable from '@/components/ResultsTable';
import Sidebar from '@/components/Sidebar';
import { Juez, Campeonato, SearchFilters as Filters, Stats } from '@/types';
import { supabase, getCoordinates, calculateDistance } from '@/lib/supabase';
import { RefreshCw, Trophy } from 'lucide-react';

export default function Index() {
  const { toast } = useToast();
  const [jueces, setJueces] = useState<Juez[]>([]);
  const [campeonatos, setCampeonatos] = useState<Campeonato[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, activos: 0, disponibles: 0, actualizados: 0 });
  const [selectedJueces, setSelectedJueces] = useState<Juez[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [sedeCoords, setSedeCoords] = useState<{ lat: number; lng: number } | undefined>();
  
  const [filters, setFilters] = useState<Filters>({
    campeonatoId: '',
    numJueces: 3,
    genero: 'Indiferente',
    categoria: 'Indiferente'
  });

  const selectedCampeonato = campeonatos.find(c => c.id === filters.campeonatoId);
  const selectedSede = selectedCampeonato?.sede || '';

  // Cargar jueces desde Supabase
  const loadJueces = async () => {
    try {
      setLoading(true);
      toast({
        title: '🔄 Cargando datos',
        description: 'Obteniendo jueces desde Supabase...',
      });

      const { data, error } = await supabase
        .from('datosUsuario')
        .select('*');

      if (error) throw error;

      if (data) {
        const juecesMapped: Juez[] = data.map((item: Record<string, unknown>) => ({
          id: item.id as string,
          display_name: item.display_name as string,
          poblacion: item.poblacion as string,
          estado_licencia: item.estado_licencia as boolean,
          'estado-juez': item['estado-juez'] as boolean,
          disponible: item.disponible as boolean,
          categoria_juez: item.categoria_juez as string,
          genero: item.genero as string,
          asignaciones: (item.asignaciones as number) || 0
        }));

        setJueces(juecesMapped);

        // Calcular estadísticas
        const total = juecesMapped.length;
        const activos = juecesMapped.filter(j => j.estado_licencia === true).length;
        const disponibles = juecesMapped.filter(j => j.disponible === true).length;
        const actualizados = juecesMapped.filter(j => j['estado-juez'] === true).length;
        
        setStats({ total, activos, disponibles, actualizados });

        toast({
          title: '✅ Datos cargados',
          description: `${total} jueces cargados correctamente`,
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error cargando jueces:', error);
      toast({
        title: '❌ Error',
        description: `Error al cargar jueces: ${errorMessage}`,
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  // Cargar campeonatos desde Supabase
  const loadCampeonatos = async () => {
    try {
      toast({
        title: '🔄 Cargando campeonatos',
        description: 'Obteniendo campeonatos desde Supabase...',
      });

      const { data, error } = await supabase
        .from('campeonatos')
        .select('*');

      if (error) throw error;

      if (data && data.length > 0) {
        setCampeonatos(data);
        setFilters(prev => ({ ...prev, campeonatoId: data[0].id }));
        
        toast({
          title: '✅ Campeonatos cargados',
          description: `${data.length} campeonatos disponibles`,
        });
      } else {
        toast({
          title: '⚠️ Sin campeonatos',
          description: 'No se encontraron campeonatos en la base de datos',
          variant: 'destructive'
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error cargando campeonatos:', error);
      toast({
        title: '❌ Error',
        description: `Error al cargar campeonatos: ${errorMessage}`,
        variant: 'destructive'
      });
    }
  };

  // Buscar jueces según filtros
  const searchJueces = async () => {
    if (!selectedSede) {
      toast({
        title: '⚠️ Selecciona un campeonato',
        description: 'Por favor, selecciona un campeonato primero',
        variant: 'destructive'
      });
      return;
    }

    try {
      setSearching(true);
      setSelectedJueces([]);

      toast({
        title: '🔄 Procesando',
        description: 'Filtrando jueces y calculando distancias...',
      });

      // Filtrar jueces
      let filtered = jueces.filter(j => 
        j.estado_licencia === true &&
        j['estado-juez'] === true &&
        j.disponible === true
      );

      // Filtro de género
      if (filters.genero !== 'Indiferente') {
        filtered = filtered.filter(j => 
          j.genero.trim().toUpperCase() === filters.genero.toUpperCase()
        );
      }

      // Filtro de categoría
      if (filters.categoria !== 'Indiferente') {
        filtered = filtered.filter(j => 
          j.categoria_juez.trim() === filters.categoria
        );
      }

      if (filtered.length === 0) {
        toast({
          title: '❌ Sin resultados',
          description: 'No se encontraron jueces que cumplan los criterios',
          variant: 'destructive'
        });
        setSearching(false);
        return;
      }

      // Obtener coordenadas de la sede
      const coords = await getCoordinates(selectedSede);
      if (!coords) {
        toast({
          title: '⚠️ Error de geolocalización',
          description: `No se pudieron obtener las coordenadas de ${selectedSede}`,
          variant: 'destructive'
        });
        setSearching(false);
        return;
      }

      setSedeCoords(coords);

      // Calcular distancias
      const withDistances = await Promise.all(
        filtered.map(async (juez) => {
          const juezCoords = await getCoordinates(juez.poblacion);
          if (juezCoords) {
            const distance = calculateDistance(coords, juezCoords);
            return {
              ...juez,
              distancia_num: distance,
              distancia_km: `${distance} km`,
              coords: juezCoords
            };
          }
          return null;
        })
      );

      // Filtrar nulls y ordenar
      const validJueces = withDistances
        .filter((j): j is Juez => j !== null)
        .sort((a, b) => {
          if (a.distancia_num !== b.distancia_num) {
            return (a.distancia_num || 0) - (b.distancia_num || 0);
          }
          return a.asignaciones - b.asignaciones;
        });

      // Seleccionar los primeros N jueces
      const selected = validJueces.slice(0, filters.numJueces);
      setSelectedJueces(selected);

      toast({
        title: '✅ Búsqueda completada',
        description: `Se encontraron ${selected.length} jueces disponibles`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      console.error('Error en búsqueda:', error);
      toast({
        title: '❌ Error',
        description: `Error al buscar jueces: ${errorMessage}`,
        variant: 'destructive'
      });
    } finally {
      setSearching(false);
    }
  };

  // Cargar datos al inicio
  useEffect(() => {
    loadJueces();
    loadCampeonatos();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <div className="container mx-auto p-4 md:p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-80 flex-shrink-0">
            <Sidebar />
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            {/* Header */}
            <Card className="p-8 bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex-1">
                  <h1 className="text-3xl md:text-4xl font-bold mb-2">⚖️ Asignación Inteligente de Jueces</h1>
                  <p className="text-lg opacity-90">Sistema automatizado de selección de jueces de halterofilia</p>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={loadJueces}
                    disabled={loading}
                    className="rounded-full"
                    title="Recargar Jueces"
                  >
                    <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={loadCampeonatos}
                    disabled={loading}
                    className="rounded-full"
                    title="Recargar Campeonatos"
                  >
                    <Trophy className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Stats */}
            <StatsCards stats={stats} loading={loading} />

            {/* Search Filters */}
            <SearchFilters
              campeonatos={campeonatos}
              filters={filters}
              onFilterChange={setFilters}
              onSearch={searchJueces}
              selectedSede={selectedSede}
              loading={searching}
            />

            {/* Results */}
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-4">📊 Resultados de la Búsqueda</h2>
              <ResultsTable
                jueces={selectedJueces}
                loading={searching}
                sedeCoords={sedeCoords}
                campeonatoNombre={selectedCampeonato?.nombre}
                sede={selectedSede}
              />
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}