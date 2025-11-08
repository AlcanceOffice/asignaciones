import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Juez } from '@/types';
import { getDistanceColor, getDistanceIcon } from '@/lib/supabase';
import { ExternalLink, Search } from 'lucide-react';

interface ResultsTableProps {
  jueces: Juez[];
  loading?: boolean;
  sedeCoords?: { lat: number; lng: number };
  campeonatoNombre?: string;
  sede?: string;
}

export default function ResultsTable({ jueces, loading, sedeCoords, campeonatoNombre, sede }: ResultsTableProps) {
  if (loading) {
    return (
      <Card className="w-full p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-center text-gray-500 text-lg">🔄 Procesando jueces...</p>
        </div>
      </Card>
    );
  }

  if (jueces.length === 0) {
    return (
      <Card className="w-full p-8 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex flex-col items-center justify-center">
          <Search className="h-16 w-16 text-gray-400 mb-4" />
          <p className="text-center text-gray-500 text-lg font-semibold mb-2">
            Los resultados aparecerán aquí después de aplicar los filtros
          </p>
          <p className="text-center text-gray-400 text-sm">
            Configura los parámetros de búsqueda y haz clic en "Buscar Jueces Disponibles"
          </p>
        </div>
      </Card>
    );
  }

  const avgDistance = Math.round(jueces.reduce((sum, j) => sum + (j.distancia_num || 0), 0) / jueces.length);
  const minDistance = Math.min(...jueces.map(j => j.distancia_num || 0));
  const maxDistance = Math.max(...jueces.map(j => j.distancia_num || 0));

  return (
    <div className="space-y-4">
      {/* Estadísticas de resultados */}
      <Card className="w-full p-6">
        <h3 className="text-xl font-bold mb-4">📊 Resumen de Selección</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-blue-50">
            <p className="text-sm text-gray-600 mb-1">Jueces Seleccionados</p>
            <p className="text-2xl font-bold text-blue-600">{jueces.length}</p>
          </Card>
          <Card className="p-4 bg-green-50">
            <p className="text-sm text-gray-600 mb-1">Distancia Promedio</p>
            <p className="text-2xl font-bold text-green-600">{avgDistance} km</p>
          </Card>
          <Card className="p-4 bg-orange-50">
            <p className="text-sm text-gray-600 mb-1">Distancia Mínima</p>
            <p className="text-2xl font-bold text-orange-600">{minDistance} km</p>
          </Card>
          <Card className="p-4 bg-red-50">
            <p className="text-sm text-gray-600 mb-1">Distancia Máxima</p>
            <p className="text-2xl font-bold text-red-600">{maxDistance} km</p>
          </Card>
        </div>
      </Card>

      {/* Tabs con tabla y mapa */}
      <Card className="w-full p-6">
        <Tabs defaultValue="table" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="table">📋 Tabla de Jueces</TabsTrigger>
            <TabsTrigger value="map">🗺️ Mapa Interactivo</TabsTrigger>
          </TabsList>
          
          <TabsContent value="table" className="mt-4">
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>👤 Nombre</TableHead>
                    <TableHead>🏙️ Población</TableHead>
                    <TableHead>🎖️ Categoría</TableHead>
                    <TableHead>👥 Género</TableHead>
                    <TableHead>📍 Distancia</TableHead>
                    <TableHead>📊 Asignaciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jueces.map((juez) => (
                    <TableRow key={juez.id}>
                      <TableCell className="font-medium">{juez.display_name}</TableCell>
                      <TableCell>{juez.poblacion}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{juez.categoria_juez}</Badge>
                      </TableCell>
                      <TableCell>{juez.genero}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          {getDistanceIcon(juez.distancia_num || 0)}
                          <span className="font-semibold">{juez.distancia_km}</span>
                        </span>
                      </TableCell>
                      <TableCell>{juez.asignaciones}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          
          <TabsContent value="map" className="mt-4">
            <div className="space-y-4">
              <h3 className="text-xl font-bold">🗺️ Mapa de Ubicaciones</h3>
              
              {sedeCoords && (
                <Card className="p-4 bg-blue-50">
                  <p className="text-lg font-bold text-blue-700">📍 Campeonato: {campeonatoNombre}</p>
                  <p className="text-md text-blue-600">🏙️ Sede: {sede}</p>
                  <p className="text-sm text-blue-600">
                    📌 Coordenadas: {sedeCoords.lat.toFixed(4)}, {sedeCoords.lng.toFixed(4)}
                  </p>
                </Card>
              )}

              <div>
                <h4 className="text-lg font-bold mb-3">👥 Jueces Seleccionados por Distancia:</h4>
                
                {jueces.map((juez) => {
                  const color = getDistanceColor(juez.distancia_num || 0);
                  const colorClasses = {
                    green: 'bg-green-50 border-green-300',
                    blue: 'bg-blue-50 border-blue-300',
                    orange: 'bg-orange-50 border-orange-300',
                    red: 'bg-red-50 border-red-300'
                  };

                  return (
                    <Card key={juez.id} className={`p-4 mb-3 border-2 ${colorClasses[color as keyof typeof colorClasses]}`}>
                      <div className="flex items-center gap-4">
                        <span className="text-3xl">{getDistanceIcon(juez.distancia_num || 0)}</span>
                        
                        <div className="flex-1">
                          <p className="text-lg font-bold">👤 {juez.display_name}</p>
                          <div className="flex gap-4 mt-2 text-sm">
                            <span>🏙️ {juez.poblacion}</span>
                            <span className="font-bold">📏 {juez.distancia_km}</span>
                          </div>
                          <div className="flex gap-4 mt-1 text-xs text-gray-600">
                            <span>🎖️ {juez.categoria_juez}</span>
                            <span>👥 {juez.genero}</span>
                          </div>
                          {juez.coords && (
                            <p className="text-xs text-gray-500 mt-1">
                              📍 Coordenadas: {juez.coords.lat.toFixed(4)}, {juez.coords.lng.toFixed(4)}
                            </p>
                          )}
                        </div>
                        
                        {juez.coords && sedeCoords && (
                          <Button
                            variant="outline"
                            size="sm"
                            asChild
                          >
                            <a
                              href={`https://www.google.com/maps/dir/${sedeCoords.lat},${sedeCoords.lng}/${juez.coords.lat},${juez.coords.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2"
                            >
                              Ver en Google Maps
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>

              {/* Leyenda */}
              <Card className="p-4 bg-gray-50">
                <p className="font-bold mb-2">📊 Leyenda de Distancias:</p>
                <div className="flex flex-wrap gap-6 text-sm">
                  <span>🟢 0-25 km</span>
                  <span>🔵 25-50 km</span>
                  <span>🟠 50-75 km</span>
                  <span>🔴 Más de 75 km</span>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}