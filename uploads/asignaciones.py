from nicegui import ui
import pandas as pd
from geopy.distance import geodesic
from geopy.geocoders import Nominatim
import asyncio
import socket
from supabase import create_client, Client

# Configuración de Supabase
SUPABASE_URL = "https://vfskdjigdxszsofklaxd.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZmc2tkamlnZHhzenNvZmtsYXhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4MTc2MzcsImV4cCI6MjA3MDM5MzYzN30.Ojv960ZU7YW9MfFqRq6UIqydIEW-Epk3i8jg6SKzSIo"
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Función para encontrar un puerto disponible
def find_free_port(start_port=8080, max_attempts=10):
    for port in range(start_port, start_port + max_attempts):
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            sock.bind(('', port))
            sock.close()
            return port
        except OSError:
            continue
    return start_port

# Variables globales
df_jueces = pd.DataFrame()
df_campeonatos = pd.DataFrame()
geolocator = Nominatim(user_agent="halterofilia_app")
coordenadas_cache = {}
tabla_resultados = None
stats_container = None
selector_campeonato = None
label_sede = None

# Funciones de cálculo
def calcular_distancia(pob1, pob2):
    try:
        for pob in [pob1, pob2]:
            if pob not in coordenadas_cache:
                loc = geolocator.geocode(f"{pob}, España")
                if loc:
                    coordenadas_cache[pob] = (loc.latitude, loc.longitude)
                else:
                    coordenadas_cache[pob] = None
        if coordenadas_cache[pob1] and coordenadas_cache[pob2]:
            km = int(geodesic(coordenadas_cache[pob1], coordenadas_cache[pob2]).km)
            return f"{km} km"
    except Exception as e:
        print(f"Error calculando distancia entre {pob1} y {pob2}: {e}")
    return None

def color_por_distancia(km):
    if km < 25:
        return 'green'
    elif km < 50:
        return 'blue'
    elif km < 75:
        return 'orange'
    else:
        return 'red'

# Función para cargar campeonatos desde Supabase
async def cargar_campeonatos_supabase():
    global df_campeonatos, selector_campeonato
    try:
        ui.notify("🔄 Cargando campeonatos desde Supabase...", type='info', position='top')
        
        response = supabase.table('campeonatos').select('*').execute()
        
        if response.data:
            df_campeonatos = pd.DataFrame(response.data)
            print(f"📊 Campeonatos cargados: {len(df_campeonatos)}")
            
            # Actualizar el selector con los nombres de campeonatos
            if selector_campeonato:
                nombres_campeonatos = df_campeonatos['nombre'].tolist()
                selector_campeonato.options = nombres_campeonatos
                if nombres_campeonatos:
                    selector_campeonato.value = nombres_campeonatos[0]
                    actualizar_sede_campeonato()
            
            ui.notify(f"✅ {len(df_campeonatos)} campeonatos cargados", type='positive', position='top')
            return True
        else:
            ui.notify("⚠️ No se encontraron campeonatos", type='warning', position='top')
            return False
            
    except Exception as ex:
        error_msg = f"❌ Error al cargar campeonatos: {ex}"
        ui.notify(error_msg, type='negative', position='top', timeout=10000)
        print(f"Error detallado: {ex}")
        import traceback
        traceback.print_exc()
        return False

# Función para actualizar la sede cuando se selecciona un campeonato
def actualizar_sede_campeonato():
    global df_campeonatos, selector_campeonato, label_sede
    
    if selector_campeonato and selector_campeonato.value and not df_campeonatos.empty:
        campeonato_seleccionado = df_campeonatos[df_campeonatos['nombre'] == selector_campeonato.value]
        if not campeonato_seleccionado.empty:
            sede = campeonato_seleccionado.iloc[0]['sede']
            if label_sede:
                label_sede.set_text(f"📍 Sede: {sede}")
            print(f"✅ Campeonato seleccionado: {selector_campeonato.value} - Sede: {sede}")

# Función para obtener la sede del campeonato seleccionado
def obtener_sede_campeonato():
    global df_campeonatos, selector_campeonato
    
    if selector_campeonato and selector_campeonato.value and not df_campeonatos.empty:
        campeonato_seleccionado = df_campeonatos[df_campeonatos['nombre'] == selector_campeonato.value]
        if not campeonato_seleccionado.empty:
            return campeonato_seleccionado.iloc[0]['sede']
    return None

# Función para cargar datos desde Supabase
async def cargar_datos_supabase():
    global df_jueces
    try:
        # Mostrar mensaje de carga
        ui.notify("🔄 Cargando datos desde Supabase...", type='info', position='top')
        
        # Obtener datos de la tabla datosUsuario
        response = supabase.table('datosUsuario').select('*').execute()
        
        if response.data:
            # Convertir a DataFrame
            df_jueces = pd.DataFrame(response.data)
            
            print(f"📊 Columnas obtenidas de Supabase: {list(df_jueces.columns)}")
            print(f"📊 Tipo de dato estado_licencia: {df_jueces['estado_licencia'].dtype}")
            print(f"📊 Valores únicos estado_licencia: {df_jueces['estado_licencia'].unique()}")
            print(f"📊 Tipo de dato estado-juez: {df_jueces['estado-juez'].dtype}")
            print(f"📊 Valores únicos estado-juez: {df_jueces['estado-juez'].unique()}")
            
            # Mapear columnas de Supabase a nombres esperados por la aplicación
            column_mapping = {
                'disponible': 'DISPONIBLE',
                'estado_licencia': 'ESTADO LICENCIA',
                'asignaciones': 'ASIGNACIONES',
                'categoria_juez': 'CATEGORIA',
                'genero': 'GENERO',
                'display_name': 'NOMBRE',
                'poblacion': 'POBLACION',
                'estado-juez': 'ESTADO JUEZ'
            }
            
            # Renombrar columnas
            df_jueces = df_jueces.rename(columns=column_mapping)
            
            print(f"📊 Columnas después del mapeo: {list(df_jueces.columns)}")
            
            # Asegurar que las columnas necesarias existen
            required_columns = ['NOMBRE', 'POBLACION', 'ESTADO LICENCIA', 'ESTADO JUEZ', 
                              'DISPONIBLE', 'CATEGORIA', 'GENERO', 'ASIGNACIONES']
            
            missing_columns = [col for col in required_columns if col not in df_jueces.columns]
            if missing_columns:
                error_msg = f"⚠️ Faltan columnas: {', '.join(missing_columns)}"
                print(error_msg)
                print(f"📋 Columnas disponibles: {list(df_jueces.columns)}")
                ui.notify(error_msg, type='warning', position='top', timeout=10000)
                return False
            
            ui.notify(f"✅ Datos cargados correctamente: {len(df_jueces)} jueces", type='positive', position='top')
            
            # Mostrar estadísticas
            total_jueces = len(df_jueces)
            
            # Todos los campos son booleanos
            activos = len(df_jueces[df_jueces['ESTADO LICENCIA'] == True])
            disponibles = len(df_jueces[df_jueces['DISPONIBLE'] == True])
            
            print(f"📊 Estadísticas calculadas:")
            print(f"  Total jueces: {total_jueces}")
            print(f"  Licencias activas (True): {activos}")
            print(f"  Disponibles (True): {disponibles}")
            
            with stats_card:
                stats_card.clear()
                with ui.row().classes('w-full gap-4'):
                    with ui.card().classes('flex-1'):
                        ui.label('📊 Total Jueces').classes('text-sm text-gray-600')
                        ui.label(str(total_jueces)).classes('text-3xl font-bold text-blue-600')
                    
                    with ui.card().classes('flex-1'):
                        ui.label('✅ Licencias Activas').classes('text-sm text-gray-600')
                        ui.label(str(activos)).classes('text-3xl font-bold text-green-600')
                    
                    with ui.card().classes('flex-1'):
                        ui.label('🟢 Disponibles').classes('text-sm text-gray-600')
                        ui.label(str(disponibles)).classes('text-3xl font-bold text-emerald-600')
            
            return True
            
    except Exception as ex:
        error_msg = f"❌ Error al cargar datos de Supabase: {ex}"
        ui.notify(error_msg, type='negative', position='top', timeout=10000)
        print(f"Error detallado: {ex}")
        import traceback
        traceback.print_exc()
        return False

async def seleccionar_jueces(num, genero, categoria):
    global df_jueces, tabla_resultados
    
    # Obtener la sede del campeonato seleccionado
    poblacion = obtener_sede_campeonato()
    
    if not poblacion:
        ui.notify("⚠️ Por favor, selecciona un campeonato", type='warning', position='top')
        return

    if df_jueces.empty:
        ui.notify("⚠️ No hay datos cargados. Intenta recargar desde Supabase", type='warning', position='top')
        return

    tabla_resultados.clear()
    
    # Mostrar progreso
    with tabla_resultados:
        progress_card = ui.card().classes('w-full')
        with progress_card:
            ui.label('🔄 Procesando jueces...').classes('text-lg font-bold mb-4')
            progress = ui.linear_progress(value=0).classes('w-full')
    
    await asyncio.sleep(0.1)
    progress.set_value(0.3)

    # Filtrar jueces - TODOS LOS CAMPOS SON BOOLEANOS
    print(f"\n🔍 Iniciando filtrado de jueces...")
    print(f"  Total jueces antes de filtrar: {len(df_jueces)}")
    print(f"  Parámetros de búsqueda: género={genero}, categoría={categoria}")
    
    # Filtro por estado de licencia
    filtro_licencia = df_jueces['ESTADO LICENCIA'] == True
    print(f"  Jueces con licencia activa: {filtro_licencia.sum()}")
    
    # Filtro por estado de juez
    filtro_estado = df_jueces['ESTADO JUEZ'] == True
    print(f"  Jueces con estado actualizado: {filtro_estado.sum()}")
    
    # Filtro por disponibilidad
    filtro_disponible = df_jueces['DISPONIBLE'] == True
    print(f"  Jueces disponibles: {filtro_disponible.sum()}")
    
    # Aplicar todos los filtros
    df_filtrado = df_jueces[filtro_licencia & filtro_estado & filtro_disponible].copy()
    print(f"  Jueces después de filtros básicos: {len(df_filtrado)}")
    
    # Mostrar valores de género antes del filtro
    if len(df_filtrado) > 0:
        print(f"  Valores de GENERO en datos filtrados: {df_filtrado['GENERO'].unique()}")

    # Filtro de género - NORMALIZAR A MAYÚSCULAS
    if genero != 'Indiferente':
        genero_upper = genero.upper()
        print(f"  Buscando género: {genero} -> {genero_upper}")
        df_filtrado = df_filtrado[df_filtrado['GENERO'].astype(str).str.strip().str.upper() == genero_upper]
        print(f"  Jueces después de filtro de género: {len(df_filtrado)}")
        
    # Filtro de categoría
    if categoria != 'Indiferente':
        print(f"  Valores de CATEGORIA en datos: {df_filtrado['CATEGORIA'].unique() if len(df_filtrado) > 0 else 'N/A'}")
        print(f"  Buscando categoría: {categoria}")
        df_filtrado = df_filtrado[df_filtrado['CATEGORIA'].astype(str).str.strip() == categoria]
        print(f"  Jueces después de filtro de categoría: {len(df_filtrado)}")

    progress.set_value(0.6)
    
    # Calcular distancias
    print(f"\n📏 Calculando distancias desde {poblacion}...")
    df_filtrado['DISTANCIA KM'] = df_filtrado['POBLACION'].apply(lambda x: calcular_distancia(x, poblacion))
    
    # Contar cuántas distancias se calcularon exitosamente
    distancias_validas = df_filtrado['DISTANCIA KM'].notnull().sum()
    print(f"  Distancias calculadas exitosamente: {distancias_validas}/{len(df_filtrado)}")
    
    df_filtrado = df_filtrado[df_filtrado['DISTANCIA KM'].notnull()]
    
    if len(df_filtrado) > 0:
        df_filtrado['DISTANCIA NUM'] = df_filtrado['DISTANCIA KM'].str.replace(' km', '').astype(float)
        df_ordenado = df_filtrado.sort_values(by=['DISTANCIA NUM', 'ASIGNACIONES'], ascending=[True, True])
    else:
        df_ordenado = df_filtrado

    print(f"  Jueces finales ordenados por distancia: {len(df_ordenado)}")
    if len(df_ordenado) > 0:
        print(f"  Jueces encontrados:")
        for idx, juez in df_ordenado.head(num).iterrows():
            print(f"    - {juez['NOMBRE']} ({juez['POBLACION']}) - {juez['DISTANCIA KM']}")

    progress.set_value(1.0)
    await asyncio.sleep(0.3)
    progress_card.delete()

    if df_ordenado.empty:
        with tabla_resultados:
            with ui.card().classes('w-full p-8 bg-red-50'):
                ui.label('❌ No se encontraron jueces que cumplan los criterios').classes('text-center text-red-600 text-xl font-bold mb-4')
                ui.label('Verifica los filtros aplicados:').classes('text-center text-red-500 text-sm')
                with ui.column().classes('mt-4 gap-2'):
                    ui.label(f'• Género: {genero}').classes('text-sm')
                    ui.label(f'• Categoría: {categoria}').classes('text-sm')
                    ui.label(f'• Sede: {poblacion}').classes('text-sm')
        return

    jueces_seleccionados = df_ordenado.head(num)
    
    # Preparar datos para el mapa
    centro_coords = coordenadas_cache.get(poblacion)
    
    with tabla_resultados:
        # Estadísticas de resultados
        with ui.card().classes('w-full mb-4'):
            ui.label('📊 Resumen de Selección').classes('text-xl font-bold mb-4')
            with ui.row().classes('w-full gap-4'):
                with ui.card().classes('flex-1 bg-blue-50'):
                    ui.label('Jueces Seleccionados').classes('text-sm text-gray-600')
                    ui.label(str(len(jueces_seleccionados))).classes('text-2xl font-bold text-blue-600')
                
                with ui.card().classes('flex-1 bg-green-50'):
                    ui.label('Distancia Promedio').classes('text-sm text-gray-600')
                    avg_dist = int(jueces_seleccionados['DISTANCIA NUM'].mean())
                    ui.label(f'{avg_dist} km').classes('text-2xl font-bold text-green-600')
                
                with ui.card().classes('flex-1 bg-orange-50'):
                    ui.label('Distancia Mínima').classes('text-sm text-gray-600')
                    min_dist = int(jueces_seleccionados['DISTANCIA NUM'].min())
                    ui.label(f'{min_dist} km').classes('text-2xl font-bold text-orange-600')
                
                with ui.card().classes('flex-1 bg-red-50'):
                    ui.label('Distancia Máxima').classes('text-sm text-gray-600')
                    max_dist = int(jueces_seleccionados['DISTANCIA NUM'].max())
                    ui.label(f'{max_dist} km').classes('text-2xl font-bold text-red-600')

        # Tabla de resultados con tabs
        with ui.card().classes('w-full'):
            with ui.tabs().classes('w-full') as tabs:
                tab_table = ui.tab('📋 Tabla de Jueces')
                tab_map = ui.tab('🗺️ Mapa Interactivo')
            
            with ui.tab_panels(tabs, value=tab_table).classes('w-full'):
                with ui.tab_panel(tab_table):
                    # Preparar columnas para la tabla
                    columns = [
                        {'name': 'NOMBRE', 'label': '👤 Nombre', 'field': 'NOMBRE', 'sortable': True, 'align': 'left'},
                        {'name': 'POBLACION', 'label': '🏙️ Población', 'field': 'POBLACION', 'sortable': True},
                        {'name': 'CATEGORIA', 'label': '🎖️ Categoría', 'field': 'CATEGORIA', 'sortable': True},
                        {'name': 'GENERO', 'label': '👥 Género', 'field': 'GENERO', 'sortable': True},
                        {'name': 'DISTANCIA KM', 'label': '📍 Distancia', 'field': 'DISTANCIA KM', 'sortable': True},
                        {'name': 'ASIGNACIONES', 'label': '📊 Asignaciones', 'field': 'ASIGNACIONES', 'sortable': True},
                    ]
                    
                    ui.table(
                        columns=columns,
                        rows=jueces_seleccionados.to_dict('records'),
                        row_key='NOMBRE',
                        pagination={'rowsPerPage': 10, 'sortBy': 'DISTANCIA NUM', 'descending': False}
                    ).classes('w-full shadow-lg')
                
                with ui.tab_panel(tab_map):
                    ui.label('🗺️ Mapa de Ubicaciones').classes('text-xl font-bold mb-4')
                    
                    if centro_coords:
                        # Crear lista de ubicaciones para mostrar
                        with ui.card().classes('w-full p-4 bg-blue-50 mb-4'):
                            ui.label(f'📍 Campeonato: {selector_campeonato.value}').classes('text-lg font-bold text-blue-700')
                            ui.label(f'🏙️ Sede: {poblacion}').classes('text-md text-blue-600')
                            ui.label(f'📌 Coordenadas: {centro_coords[0]:.4f}, {centro_coords[1]:.4f}').classes('text-sm text-blue-600')
                        
                        # Mostrar jueces en tarjetas con información de ubicación
                        ui.label('👥 Jueces Seleccionados por Distancia:').classes('text-lg font-bold mb-3')
                        
                        for idx, juez in jueces_seleccionados.iterrows():
                            loc = coordenadas_cache.get(juez['POBLACION'])
                            if loc:
                                color_class = {
                                    'green': 'bg-green-50 border-green-300',
                                    'blue': 'bg-blue-50 border-blue-300',
                                    'orange': 'bg-orange-50 border-orange-300',
                                    'red': 'bg-red-50 border-red-300'
                                }.get(color_por_distancia(juez['DISTANCIA NUM']), 'bg-gray-50')
                                
                                with ui.card().classes(f'w-full p-4 mb-3 border-2 {color_class}'):
                                    with ui.row().classes('w-full items-center gap-4'):
                                        # Icono de distancia
                                        distance_color = color_por_distancia(juez['DISTANCIA NUM'])
                                        icon_map = {'green': '🟢', 'blue': '🔵', 'orange': '🟠', 'red': '🔴'}
                                        ui.label(icon_map.get(distance_color, '⚪')).classes('text-3xl')
                                        
                                        # Información del juez
                                        with ui.column().classes('flex-1'):
                                            ui.label(f"👤 {juez['NOMBRE']}").classes('text-lg font-bold')
                                            with ui.row().classes('gap-4 mt-2'):
                                                ui.label(f"🏙️ {juez['POBLACION']}").classes('text-sm')
                                                ui.label(f"📏 {juez['DISTANCIA KM']}").classes('text-sm font-bold')
                                            with ui.row().classes('gap-4 mt-1'):
                                                ui.label(f"🎖️ {juez['CATEGORIA']}").classes('text-xs text-gray-600')
                                                ui.label(f"👥 {juez['GENERO']}").classes('text-xs text-gray-600')
                                            ui.label(f"📍 Coordenadas: {loc[0]:.4f}, {loc[1]:.4f}").classes('text-xs text-gray-500 mt-1')
                                        
                                        # Botón para ver en Google Maps
                                        with ui.column().classes('items-end'):
                                            ui.link('Ver en Google Maps', 
                                                   f'https://www.google.com/maps/dir/{centro_coords[0]},{centro_coords[1]}/{loc[0]},{loc[1]}',
                                                   new_tab=True).classes('text-blue-600 text-sm')
                        
                        # Leyenda de colores
                        with ui.card().classes('w-full p-4 bg-gray-50 mt-4'):
                            ui.label('📊 Leyenda de Distancias:').classes('font-bold mb-2')
                            with ui.row().classes('gap-6'):
                                ui.label('🟢 0-25 km').classes('text-sm')
                                ui.label('🔵 25-50 km').classes('text-sm')
                                ui.label('🟠 50-75 km').classes('text-sm')
                                ui.label('🔴 Más de 75 km').classes('text-sm')
                    else:
                        with ui.card().classes('w-full p-8 bg-red-50'):
                            ui.label('❌ No se pudieron obtener las coordenadas').classes('text-center text-red-600 text-lg font-bold')
                            ui.label(f'No se encontraron coordenadas para: {poblacion}').classes('text-center text-red-500 text-sm mt-2')

# Estilos CSS personalizados
ui.add_head_html('''
<style>
    .custom-card {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 16px;
        padding: 24px;
        box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    }
    
    .stat-card {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    .stat-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 12px 24px rgba(0,0,0,0.15);
    }
    
    .custom-button {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        transition: all 0.3s ease;
    }
    
    .custom-button:hover {
        transform: scale(1.05);
        box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
    }
    
    .logo-container {
        transition: transform 0.3s ease;
    }
    
    .logo-container:hover {
        transform: scale(1.1);
    }
    
    .equal-height-card {
        display: flex;
        flex-direction: column;
        height: 100%;
    }
    
    .main-container {
        display: flex;
        justify-content: center;
        align-items: flex-start;
        min-height: 100vh;
        width: 100%;
    }
    
    .content-wrapper {
        max-width: 1600px;
        width: 100%;
        margin: 0 auto;
    }
</style>
''')

# Layout principal
with ui.element('div').classes('min-h-screen main-container').style('background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'):
    with ui.element('div').classes('content-wrapper'):
        with ui.row().classes('w-full p-8 gap-8'):
            # COLUMNA IZQUIERDA - Solo Logos e Información
            with ui.column().classes('gap-6').style('width: 300px; min-width: 300px;'):
                with ui.card().classes('w-full p-6 items-center logo-container'):
                    ui.image('https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/LOGO%20FEDE.png').classes('w-32 mb-2')
                    ui.label('Federación de Halterofilia').classes('text-sm text-center text-gray-600')
                
                with ui.card().classes('w-full p-6 items-center logo-container'):
                    ui.image('https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/COMITE%20JUECES.png').classes('w-32 mb-2')
                    ui.label('Comité de Jueces').classes('text-sm text-center text-gray-600')
                
                with ui.card().classes('w-full p-6 items-center logo-container'):
                    ui.image('https://vfskdjigdxszsofklaxd.supabase.co/storage/v1/object/public/Logos%20FHCV/LEVANTADORA%20OK.png').classes('w-32 mb-2')
                    ui.label('Halterofilia CV').classes('text-sm text-center text-gray-600')
                
                # Info card
                with ui.card().classes('w-full p-6 bg-gradient-to-br from-blue-50 to-indigo-50'):
                    ui.label('ℹ️ Información').classes('text-lg font-bold mb-3')
                    ui.label('Esta herramienta selecciona jueces basándose en:').classes('text-sm mb-2')
                    with ui.column().classes('gap-2 ml-4'):
                        ui.label('• Distancia al campeonato').classes('text-xs text-gray-700')
                        ui.label('• Disponibilidad').classes('text-xs text-gray-700')
                        ui.label('• Estado de licencia').classes('text-xs text-gray-700')
                        ui.label('• Número de asignaciones').classes('text-xs text-gray-700')

            # COLUMNA DERECHA - Todo el contenido principal
            with ui.column().classes('gap-6').style('flex: 1;'):
                # Header con botones de recarga a la derecha
                with ui.card().classes('w-full p-8 custom-card'):
                    with ui.row().classes('w-full items-center justify-between'):
                        # Título a la izquierda
                        with ui.column().classes('flex-1'):
                            ui.label('⚖️ Asignación Inteligente de Jueces').classes('text-4xl font-bold text-white mb-2')
                            ui.label('Sistema automatizado de selección de jueces de halterofilia').classes('text-lg text-white opacity-90')
                        
                        # Botones de recarga a la derecha
                        with ui.row().classes('gap-3'):
                            ui.button(
                                icon='refresh',
                                on_click=cargar_datos_supabase
                            ).classes('bg-white/20 hover:bg-white/30 text-white').props('round').tooltip('Recargar Jueces')
                            
                            ui.button(
                                icon='emoji_events',
                                on_click=cargar_campeonatos_supabase
                            ).classes('bg-white/20 hover:bg-white/30 text-white').props('round').tooltip('Recargar Campeonatos')

                # Estadísticas del archivo
                stats_card = ui.card().classes('w-full p-6')
                with stats_card:
                    ui.label('🔄 Cargando datos desde Supabase...').classes('text-center text-gray-500 italic')

                # Card de configuración
                with ui.card().classes('w-full p-6'):
                    ui.label('⚙️ Configuración de Búsqueda').classes('text-2xl font-bold mb-6')
                    
                    # Selector de campeonato y sede
                    with ui.row().classes('w-full gap-4'):
                        with ui.card().classes('flex-1 p-4 bg-gradient-to-br from-green-50 to-emerald-50').style('min-height: 160px;'):
                            ui.label('🏆 Seleccionar Campeonato').classes('font-bold mb-2')
                            selector_campeonato = ui.select(
                                [],
                                label="Campeonato",
                                on_change=actualizar_sede_campeonato
                            ).classes('w-full').props('outlined')
                            ui.label('Selecciona el campeonato de la lista').classes('text-xs text-gray-500 mt-2')
                        
                        with ui.card().classes('flex-1 p-4 bg-gradient-to-br from-blue-50 to-cyan-50').style('min-height: 160px;'):
                            ui.label('📍 Sede del Campeonato').classes('font-bold mb-2')
                            label_sede = ui.label('Sede: -').classes('text-lg font-bold text-blue-700 mt-2')
                            ui.label('La sede se mostrará automáticamente').classes('text-xs text-gray-500 mt-2')

                    with ui.row().classes('w-full gap-4 mt-6'):
                        with ui.card().classes('flex-1 p-4 bg-blue-50'):
                            ui.label('🔢 Número de Jueces').classes('font-bold mb-2')
                            num_jueces = ui.select(
                                [str(i) for i in range(1, 11)],
                                label="Selecciona cantidad",
                                value='3'
                            ).classes('w-full')
                        
                        with ui.card().classes('flex-1 p-4 bg-pink-50'):
                            ui.label('👥 Género').classes('font-bold mb-2')
                            genero = ui.select(
                                ["Masculino", "Femenino", "Indiferente"],
                                label="Preferencia de género",
                                value="Indiferente"
                            ).classes('w-full')
                        
                        with ui.card().classes('flex-1 p-4 bg-amber-50'):
                            ui.label('🎖️ Categoría').classes('font-bold mb-2')
                            categoria = ui.select(
                                ["Primera", "Segunda", "Internacional 1", "Internacional 2", "Indiferente"],
                                label="Categoría del juez",
                                value="Indiferente"
                            ).classes('w-full')

                    # Botón de búsqueda
                    with ui.row().classes('w-full justify-center mt-8'):
                        ui.button(
                            '🔍 Buscar Jueces Disponibles',
                            on_click=lambda: seleccionar_jueces(
                                int(num_jueces.value),
                                genero.value,
                                categoria.value
                            )
                        ).classes('px-12 py-4 text-lg font-bold custom-button text-white').props('rounded size=lg')

                # Contenedor de resultados
                with ui.card().classes('w-full p-6'):
                    ui.label('📊 Resultados de la Búsqueda').classes('text-2xl font-bold mb-4')
                    tabla_resultados = ui.column().classes('w-full')
                    with tabla_resultados:
                        with ui.card().classes('w-full p-8 bg-gradient-to-br from-gray-50 to-gray-100'):
                            ui.icon('search', size='4rem').classes('text-gray-400 mb-4')
                            ui.label('Los resultados aparecerán aquí después de aplicar los filtros').classes('text-center text-gray-500 text-lg')
                            ui.label('Configura los parámetros de búsqueda y haz clic en "Buscar Jueces Disponibles"').classes('text-center text-gray-400 text-sm mt-2')

# Cargar datos automáticamente al inicio
ui.timer(1.0, cargar_datos_supabase, once=True)
ui.timer(1.5, cargar_campeonatos_supabase, once=True)

# Encontrar un puerto disponible y ejecutar
free_port = find_free_port()
print(f"🚀 Iniciando aplicación en puerto {free_port}")
ui.run(title='🎯 Sistema de Asignación de Jueces', favicon='🏋️', port=free_port, reload=False)