# 🏛️ Sistema de Asignación de Jueces

Aplicación web moderna para la gestión y asignación inteligente de jueces según criterios geográficos, disponibilidad y licencias activas.

## ✨ Características Principales

- 📊 **Estadísticas en Tiempo Real**: Visualización de jueces totales, activos, disponibles y actualizados
- 🔍 **Búsqueda Avanzada**: Filtrado por nombre, ubicación, disponibilidad y licencias
- 📍 **Geolocalización**: Búsqueda de jueces por proximidad geográfica
- ✅ **Gestión de Licencias**: Control de licencias activas y estados de jueces
- 🎨 **Interfaz Moderna**: Diseño responsive con Shadcn-UI y Tailwind CSS
- 🔄 **Actualización Automática**: Datos sincronizados con Supabase en tiempo real

## 🛠️ Tecnologías

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Components**: Shadcn-UI
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Routing**: React Router v6
- **State Management**: React Query (TanStack Query)

## 📋 Requisitos Previos

- Node.js 18+ o superior
- pnpm (recomendado) o npm
- Cuenta de Supabase (para la base de datos)

## 🚀 Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/TU-USUARIO/asignacion-jueces.git
cd asignacion-jueces
```

2. Instala las dependencias:
```bash
pnpm install
```

3. Configura las variables de entorno:
Crea un archivo `.env` en la raíz del proyecto con tus credenciales de Supabase:
```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

4. Inicia el servidor de desarrollo:
```bash
pnpm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📦 Scripts Disponibles

- `pnpm run dev` - Inicia el servidor de desarrollo
- `pnpm run build` - Construye la aplicación para producción
- `pnpm run preview` - Previsualiza la build de producción
- `pnpm run lint` - Ejecuta el linter para verificar el código

## 🗂️ Estructura del Proyecto

```
shadcn-ui/
├── public/              # Archivos estáticos
├── src/
│   ├── components/      # Componentes React
│   │   ├── ui/         # Componentes Shadcn-UI
│   │   ├── SearchFilters.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── StatsCards.tsx
│   │   └── Sidebar.tsx
│   ├── lib/            # Utilidades y configuración
│   │   ├── supabase.ts # Cliente de Supabase
│   │   └── utils.ts    # Funciones auxiliares
│   ├── pages/          # Páginas de la aplicación
│   │   └── Index.tsx   # Página principal
│   ├── types/          # Definiciones de TypeScript
│   │   └── index.ts
│   ├── App.tsx         # Componente raíz
│   └── main.tsx        # Punto de entrada
├── .gitignore
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── vite.config.ts
```

## 🌐 Despliegue

### Vercel (Recomendado)

1. Sube tu código a GitHub
2. Conecta tu repositorio con Vercel
3. Configura las variables de entorno en Vercel
4. ¡Deploy automático!

### Netlify

1. Conecta tu repositorio de GitHub
2. Build command: `pnpm run build`
3. Publish directory: `dist`
4. Configura las variables de entorno

## 📊 Base de Datos

La aplicación utiliza Supabase con las siguientes tablas:

- `jueces`: Información de jueces (nombre, ubicación, estado, licencias)
- Campos principales: `id`, `nombre`, `latitud`, `longitud`, `estado-juez`, `disponibilidad`, `licencias-activas`

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto es de uso privado.

## 👤 Autor

Desarrollado con ❤️ usando MetaGPTX (MGX)

## 🐛 Reportar Problemas

Si encuentras algún bug o tienes sugerencias, por favor abre un issue en GitHub.

---

**Nota**: Recuerda configurar correctamente tus credenciales de Supabase antes de ejecutar la aplicación.