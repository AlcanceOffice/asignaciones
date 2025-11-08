import { Card } from '@/components/ui/card';

export default function Sidebar() {
  return (
    <div className="space-y-6 w-full md:w-80">
      <Card className="p-6 flex flex-col items-center hover:shadow-lg transition-all hover:scale-105">
        <img 
          src="https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/LOGO%20FEDE.png" 
          alt="Federación de Halterofilia"
          className="w-32 mb-2"
        />
        <p className="text-sm text-center text-gray-600">Federación de Halterofilia</p>
      </Card>
      
      <Card className="p-6 flex flex-col items-center hover:shadow-lg transition-all hover:scale-105">
        <img 
          src="https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/COMITE%20JUECES.png" 
          alt="Comité de Jueces"
          className="w-32 mb-2"
        />
        <p className="text-sm text-center text-gray-600">Comité de Jueces</p>
      </Card>
      
      <Card className="p-6 flex flex-col items-center hover:shadow-lg transition-all hover:scale-105">
        <img 
          src="https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/LEVANTADORA%20OK.png" 
          alt="Halterofilia CV"
          className="w-32 mb-2"
        />
        <p className="text-sm text-center text-gray-600">Halterofilia CV</p>
      </Card>
      
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
        <h3 className="text-lg font-bold mb-3">ℹ️ Información</h3>
        <p className="text-sm mb-2">Esta herramienta selecciona jueces basándose en:</p>
        <ul className="space-y-2 ml-4 text-xs text-gray-700">
          <li>• Distancia al campeonato</li>
          <li>• Disponibilidad</li>
          <li>• Estado de licencia</li>
          <li>• Número de asignaciones</li>
        </ul>
      </Card>
    </div>
  );
}