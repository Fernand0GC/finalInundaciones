# 🌊 Sistema de Control de Inundaciones - Riberalta (Versión Unificada)

Sistema de monitoreo en tiempo real del nivel del agua para prevención de inundaciones en Riberalta, Beni - Bolivia.

## 📋 Descripción

Sistema web unificado que conecta directamente con el Arduino desde el navegador usando **Web Serial API** y guarda automáticamente los datos en **Supabase**. No requiere servidor backend separado.

### ✨ Características Principales

- **Conexión directa Arduino → Navegador**: Sin servidor Node.js intermedio
- **Almacenamiento en Supabase**: Base de datos en la nube con Realtime
- **Dashboard Público**: Muestra datos cada 2 segundos desde Supabase
- **Panel de Administración**: Gestiona la conexión Arduino y configuración
- **Historial automático**: Registros cada 5 minutos para análisis

## 🛠️ Tecnologías

### Frontend (Todo en uno)
- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** + **shadcn/ui** - UI moderna
- **Supabase** - Base de datos y Realtime
- **Web Serial API** - Conexión directa con Arduino
- **Zustand** - Estado global
- **Recharts** - Gráficos

### Backend
- **Supabase** - PostgreSQL + Realtime + Storage
- **Web Serial API** - Comunicación directa con Arduino (sin servidor)

### Hardware
- **Arduino Uno**
- **Sensor Ultrasónico HC-SR04**
- Cable USB para conexión serial

## 🚀 Instalación

### Prerrequisitos

1. **Node.js 18+** instalado
2. **Cuenta de Supabase** (gratuita): https://supabase.com
3. **Arduino Uno** con código cargado
4. **Navegador compatible**: Chrome, Edge u Opera (necesario para Web Serial API)

### Paso 1: Configurar Supabase

1. Crea un nuevo proyecto en [Supabase](https://supabase.com)
2. Ve a `SQL Editor` y ejecuta el script `supabase-schema.sql`
3. Copia las credenciales:
   - `Project URL`
   - `anon/public key`

### Paso 2: Instalar el Proyecto

```bash
# Clonar o descargar el proyecto

# Instalar dependencias
npm install

# Crear archivo .env
cp .env.example .env
```

### Paso 3: Configurar Variables de Entorno

Edita el archivo `.env` con tus credenciales de Supabase:

```env
VITE_SUPABASE_URL=tu_supabase_url_aqui
VITE_SUPABASE_ANON_KEY=tu_anon_key_aqui
```

### Paso 4: Cargar Código en Arduino

El código Arduino debe estar cargado y enviando lecturas del sensor cada segundo por el puerto serial (9600 baud).

## ▶️ Ejecución

### Iniciar la aplicación

```bash
npm run dev
```

La aplicación se abrirá en `http://localhost:5173`

## 🔧 Uso del Sistema

### 1. Dashboard Público (`/`)

- **Acceso**: Público, sin autenticación
- **Función**: Muestra datos en tiempo real desde Supabase
- **Actualización**: Cada 2 segundos
- **Datos mostrados**:
  - Distancia actual del agua al sensor
  - Profundidad estimada del agua
  - Nivel de riesgo (seguro/precaución/peligro)
  - Gráficos de tendencias
  - Tabla de historial (registros cada 5 min)

### 2. Panel de Administración (`/admin`)

- **Acceso**: `http://localhost:5173/login`
- **Credenciales por defecto**:
  - Usuario: `admin`
  - Contraseña: `admin123`

#### Funciones del Admin:

1. **Conectar Arduino**:
   - Click en "Conectar Arduino"
   - Selecciona el puerto COM del Arduino
   - Los datos se guardan automáticamente en Supabase

2. **Guardado automático**:
   - Cada lectura del sensor se guarda en `sensor_readings` (tiempo real)
   - Cada 5 minutos se guarda en `historical_records` (historial)
   - Resúmenes diarios en `daily_records`

3. **Monitoreo**:
   - Estado de conexión Arduino
   - Últimas lecturas
   - Estado de guardado en Supabase

## 🔌 Conexiones del Hardware

### Arduino Uno + Sensor HC-SR04

```
Sensor HC-SR04    →    Arduino Uno
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VCC               →    5V
GND               →    GND
TRIG              →    Pin 9
ECHO              →    Pin 10
```

### Código Arduino (Ejemplo)

```cpp
#define TRIG_PIN 9
#define ECHO_PIN 10

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
}

void loop() {
  // Trigger
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  // Leer ECHO
  long duration = pulseIn(ECHO_PIN, HIGH);
  float distance = duration * 0.034 / 2;
  
  // Enviar por serial
  Serial.println(distance);
  
  delay(1000); // 1 segundo
}
```

## 📊 Estructura de Base de Datos

### Tabla: `sensor_readings` (Tiempo Real)
- Lecturas cada segundo del sensor
- Se mantienen las últimas 24 horas
- Usado por el Dashboard público

### Tabla: `historical_records` (Historial)
- Registros cada 5 minutos
- Para análisis a largo plazo
- Se muestran en la tabla de historial

### Tabla: `daily_records` (Resúmenes Diarios)
- Un registro por día
- Estadísticas: mín, máx, promedio, final
- Análisis de tendencias

### Tabla: `system_config` (Configuración)
- Altura del sensor sobre el lecho del río
- Umbrales de riesgo (peligro/precaución)

## 🎯 Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────┐
│                    NAVEGADOR WEB                         │
│                                                           │
│  ┌──────────────────┐      ┌─────────────────────────┐  │
│  │  Panel Admin     │      │  Dashboard Público      │  │
│  │  /admin          │      │  /                      │  │
│  └────────┬─────────┘      └──────────┬──────────────┘  │
│           │                           │                  │
│           │ Web Serial API            │ Polling 2seg     │
│           ↓                           ↓                  │
│  ┌────────────────┐         ┌──────────────────────┐   │
│  │  Arduino Uno   │         │     SUPABASE         │   │
│  │  + HC-SR04     │────────→│  - sensor_readings   │   │
│  └────────────────┘ Guarda  │  - historical_records│   │
│                              │  - daily_records     │   │
│                              └──────────────────────┘   │
└─────────────────────────────────────────────────────────┘
```

### Flujo de Datos

1. **Admin conecta Arduino** → Web Serial API abre puerto USB
2. **Arduino envía datos** → Navegador recibe lecturas cada segundo
3. **Navegador guarda en Supabase** → 
   - Cada lectura: `sensor_readings`
   - Cada 5 min: `historical_records`
4. **Dashboard público lee** → Polling cada 2 segundos desde `sensor_readings`
5. **Tabla historial** → Muestra `historical_records` (últimas 24 horas)

## 🔐 Seguridad

- **Dashboard Público**: Solo lectura, sin autenticación
- **Panel Admin**: Requiere login (modificable en `Login.tsx`)
- **Supabase RLS**: Políticas configuradas para lectura pública, escritura protegida

## 📝 Configuración Avanzada

### Ajustar Umbrales de Riesgo

En la tabla `system_config` de Supabase:

```sql
UPDATE system_config SET
  sensor_height_above_riverbed = 500,  -- Altura del sensor (cm)
  danger_threshold = 50,                -- Peligro < 50cm
  warning_threshold = 100;              -- Precaución < 100cm
```

### Personalizar Frecuencias

En `src/services/arduinoSerial.ts`:
- `SAVE_INTERVAL`: Frecuencia de guardado histórico (default: 5 min)

En `src/services/supabaseData.ts`:
- Intervalo de polling: 2000ms (2 segundos)

## 🌐 Despliegue en Producción

### Opción 1: Netlify / Vercel

```bash
npm run build
# Subir carpeta dist/ a Netlify o Vercel
```

### Opción 2: Servidor Propio

```bash
npm run build
npm run preview
# O servir con nginx/apache
```

**Importante**: El Arduino debe estar conectado a la computadora donde se accede al panel de administración (por Web Serial API).

## 🔧 Solución de Problemas

### El navegador no detecta el Arduino

- **Solución**: Usa Chrome, Edge u Opera (Safari y Firefox no soportan Web Serial API)
- Verifica que el Arduino esté conectado por USB
- Asegúrate de que ningún otro programa use el puerto serial (Arduino IDE, etc.)

### No aparecen datos en el Dashboard

- Verifica que el Admin haya conectado el Arduino
- Revisa las credenciales de Supabase en `.env`
- Abre la consola del navegador para ver logs

### Error "Cannot connect to Supabase"

- Verifica que las URLs en `.env` sean correctas
- Comprueba que ejecutaste el script SQL en Supabase
- Revisa las políticas RLS en Supabase

### Los datos no se guardan

- Verifica la conexión a Internet
- Revisa los logs de la consola del navegador
- Comprueba que el proyecto de Supabase esté activo

## 📱 Compatibilidad

- **Dashboard Público**: Cualquier navegador moderno
- **Panel Admin**: Chrome 89+, Edge 89+, Opera 76+ (Web Serial API)
- **Dispositivos móviles**: Dashboard público funciona, Admin NO (Web Serial API no disponible)

## 🆚 Diferencias con la Versión Anterior

| Aspecto | Versión Anterior | Versión Nueva |
|---------|------------------|---------------|
| Backend | Node.js + Express | Sin servidor backend |
| Comunicación | WebSocket | Web Serial API + Supabase |
| Despliegue | 2 servidores separados | 1 aplicación frontend |
| Base de datos | En memoria | Supabase (persistente) |
| Tiempo real | Socket.io | Polling + Supabase Realtime |
| Complejidad | Alta | Baja |

## 📄 Archivos Importantes

```
Proyecto-de-Inundaciones/
├── supabase-schema.sql          # Schema de base de datos
├── .env.example                 # Template de variables de entorno
├── src/
│   ├── services/
│   │   ├── arduinoSerial.ts    # Conexión Web Serial API
│   │   └── supabaseData.ts     # Lectura desde Supabase
│   ├── pages/
│   │   ├── Dashboard.tsx       # Página pública
│   │   ├── Admin.tsx           # Panel de administración
│   │   └── Login.tsx           # Autenticación
│   └── store/
│       └── useFloodStore.ts    # Estado global
└── README-NUEVO.md             # Este archivo
```

## 📞 Soporte

Para problemas o consultas, revisa:
1. La consola del navegador (F12)
2. Los logs de Supabase
3. El Monitor Serial del Arduino IDE

## 🎯 Próximas Mejoras

- [ ] Notificaciones push cuando hay riesgo alto
- [ ] Exportar datos a CSV/Excel
- [ ] Múltiples sensores simultáneos
- [ ] App móvil nativa
- [ ] Predicciones con IA

---

© 2024 Sistema de Monitoreo de Inundaciones - Riberalta, Bolivia
