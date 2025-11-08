import { Card } from '@/components/ui/card';
import { Stats } from '@/types';

interface StatsCardsProps {
  stats: Stats;
  loading?: boolean;
}

export default function StatsCards({ stats, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <Card className="w-full p-6">
        <p className="text-center text-gray-500 italic">🔄 Cargando estadísticas...</p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">📊 Total Jueces</p>
        <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
      </Card>
      
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">✅ Licencias Activas</p>
        <p className="text-3xl font-bold text-green-600">{stats.activos}</p>
      </Card>
      
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">🟢 Disponibles</p>
        <p className="text-3xl font-bold text-emerald-600">{stats.disponibles}</p>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">🔄 Jueces Actualizados</p>
        <p className="text-3xl font-bold text-purple-600">{stats.actualizados}</p>
      </Card>
    </div>
  );
}