import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Campeonato, SearchFilters } from '@/types';
import { Search } from 'lucide-react';

interface SearchFiltersProps {
  campeonatos: Campeonato[];
  filters: SearchFilters;
  onFilterChange: (filters: SearchFilters) => void;
  onSearch: () => void;
  selectedSede: string;
  loading?: boolean;
}

export default function SearchFiltersComponent({ 
  campeonatos, 
  filters, 
  onFilterChange, 
  onSearch,
  selectedSede,
  loading 
}: SearchFiltersProps) {
  return (
    <Card className="w-full p-6">
      <h2 className="text-2xl font-bold mb-6">⚙️ Configuración de Búsqueda</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card className="p-4 bg-gradient-to-br from-green-50 to-emerald-50">
          <Label className="font-bold mb-2 block">🏆 Seleccionar Campeonato</Label>
          <Select
            value={filters.campeonatoId}
            onValueChange={(value) => onFilterChange({ ...filters, campeonatoId: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona un campeonato" />
            </SelectTrigger>
            <SelectContent>
              {campeonatos.map((camp) => (
                <SelectItem key={camp.id} value={camp.id}>
                  {camp.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-gray-500 mt-2">Selecciona el campeonato de la lista</p>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50">
          <Label className="font-bold mb-2 block">📍 Sede del Campeonato</Label>
          <p className="text-lg font-bold text-blue-700 mt-2">
            {selectedSede || 'Sede: -'}
          </p>
          <p className="text-xs text-gray-500 mt-2">La sede se mostrará automáticamente</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4 bg-blue-50">
          <Label className="font-bold mb-2 block">🔢 Número de Jueces</Label>
          <Select
            value={filters.numJueces.toString()}
            onValueChange={(value) => onFilterChange({ ...filters, numJueces: parseInt(value) })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <SelectItem key={num} value={num.toString()}>
                  {num}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>

        <Card className="p-4 bg-pink-50">
          <Label className="font-bold mb-2 block">👥 Género</Label>
          <Select
            value={filters.genero}
            onValueChange={(value: 'Masculino' | 'Femenino' | 'Indiferente') => onFilterChange({ ...filters, genero: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Masculino">Masculino</SelectItem>
              <SelectItem value="Femenino">Femenino</SelectItem>
              <SelectItem value="Indiferente">Indiferente</SelectItem>
            </SelectContent>
          </Select>
        </Card>

        <Card className="p-4 bg-amber-50">
          <Label className="font-bold mb-2 block">🎖️ Categoría</Label>
          <Select
            value={filters.categoria}
            onValueChange={(value: 'Primera' | 'Segunda' | 'Internacional 1' | 'Internacional 2' | 'Indiferente') => onFilterChange({ ...filters, categoria: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Primera">Primera</SelectItem>
              <SelectItem value="Segunda">Segunda</SelectItem>
              <SelectItem value="Internacional 1">Internacional 1</SelectItem>
              <SelectItem value="Internacional 2">Internacional 2</SelectItem>
              <SelectItem value="Indiferente">Indiferente</SelectItem>
            </SelectContent>
          </Select>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button
          onClick={onSearch}
          disabled={loading || !filters.campeonatoId}
          size="lg"
          className="px-12 py-6 text-lg font-bold bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700"
        >
          <Search className="mr-2 h-5 w-5" />
          {loading ? 'Buscando...' : 'Buscar Jueces Disponibles'}
        </Button>
      </div>
    </Card>
  );
}