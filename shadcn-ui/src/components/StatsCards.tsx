import { Card } from '@/components/ui/card';
import { Stats } from '@/types';

interface StatsCardsProps {
  stats: Stats;
  loading: boolean;
}

export default function StatsCards({ stats, loading }: StatsCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">👨‍⚖️ Total Jueces</p>
        <p className="text-3xl font-bold text-blue-600">{stats.total}</p>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">✅ Licencias Activas</p>
        <p className="text-3xl font-bold text-green-600">{stats.activos}</p>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow">
        <p className="text-sm text-gray-600 mb-2">📍 Disponibles</p>
        <p className="text-3xl font-bold text-purple-600">{stats.disponibles}</p>
      </Card>

      <Card className="p-6 hover:shadow-lg transition-shadow border-4 border-blue-500">
        <p className="text-sm text-gray-600 mb-2">🔄 Jueces Actualizados</p>
        <p className="text-3xl font-bold text-blue-600">{stats.actualizados}</p>
      </Card>
    </div>
  );
}