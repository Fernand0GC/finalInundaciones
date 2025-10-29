# 🌊 Sistema de Control de Inundaciones - Riberalta

Sistema de monitoreo en tiempo real del nivel del agua para prevención de inundaciones en Riberalta, Beni - Bolivia.

## 📋 Descripción

Sistema web que monitorea en tiempo real la distancia desde un sensor ultrasónico hasta la superficie del agua, calculando el riesgo de inundación y mostrando datos históricos. Utiliza un Arduino Uno conectado a la computadora via puerto serial.

## 🛠️ Tecnologías

### Frontend
- **React 18** + **TypeScript**
- **Vite** - Build tool
- **Tailwind CSS** - Estilos
- **shadcn/ui** - Componentes UI
- **Recharts** - Gráficos
- **React Router** - Navegación
- **Zustand** - Estado global
- **Socket.io Client** - WebSocket en tiempo real

### Backend
- **Node.js** + **Express**
- **Socket.io** - WebSocket server
- **SerialPort** - Comunicación con Arduino

### Hardware
- **Arduino Uno**
- **Sensor Ultrasónico HC-SR04**
- Cable USB para conexión serial

## 🚀 Instalación

### Prerrequisitos
- Node.js 18+ instalado
- Arduino Uno con el código cargado
- Puerto USB disponible

### 1. Clonar o descargar el proyecto

### 2. Instalar dependencias del Frontend
```bash
npm install
```

### 3. Instalar dependencias del Backend
```bash
cd server
npm install
cd ..
```

## ▶️ Ejecución

### Iniciar el servidor backend (Terminal 1)
```bash
cd server
npm start
```

El servidor se iniciará en `http://localhost:3001`

### Iniciar el frontend (Terminal 2)
```bash
npm run dev
```

La aplicación se abrirá en `http://localhost:5173`

## 🔧 Configuración del Sistema

### 1. Conectar Arduino
1. Conecta el Arduino Uno a un puerto USB de la computadora
2. Verifica el puerto COM asignado en el Administrador de Dispositivos de Windows
   - Usualmente es COM3, COM4, etc.

### 2. Configurar la conexión serial
1. Accede al panel de administración: `http://localhost:5173/login`
2. Credenciales por defecto:
   - **Usuario**: `admin`
   - **Contraseña**: `admin123`
3. En el panel de administración, configura:
   - **Puerto COM**: El puerto donde está conectado el Arduino (ej: COM3)
   - **Baud Rate**: 9600 (debe coincidir con el Arduino)
4. Haz clic en "Guardar Configuración" y luego "Conectar al Puerto Serial"

### 3. Ajustar parámetros de riesgo
En el archivo `server/server.js`, ajusta estas variables según tu instalación:

```javascript
// Línea ~48 - Altura del sensor sobre el lecho del río (en cm)
const sensorHeightAboveRiverbed = 500 // 5 metros - AJUSTAR SEGÚN INSTALACIÓN

// Líneas ~28-35 - Umbrales de riesgo (distancia en cm)
function calculateRiskLevel(distance) {
  if (distance < 50) {    // Menos de 50cm = PELIGRO
    return 'danger'
  } else if (distance < 100) {  // Entre 50-100cm = PRECAUCIÓN
    return 'warning'
  } else {
    return 'safe'  // Más de 100cm = SEGURO
  }
}
```

## 📱 Uso del Sistema

### Dashboard Público (`/`)
- **Acceso libre** - No requiere autenticación
- Muestra datos en tiempo real:
  - Distancia actual del agua al sensor
  - Distancia del día anterior
  - Profundidad estimada del agua
  - Semáforo de alerta de riesgo
  - Gráfico de tendencias
  - Tabla de historial diario

### Panel de Administración (`/admin`)
- **Requiere autenticación**
- Configuración del puerto serial
- Estado de conexión con Arduino
- Instrucciones de configuración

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

### Código Arduino
El código ya está en tu Arduino y envía la distancia en centímetros cada segundo:
```cpp
Serial.println(distancia); // Formato: "123.45"
```

## 📊 Características

### ✅ Tiempo Real
- Actualización de datos cada 1 segundo
- WebSocket para comunicación bidireccional
- Sin necesidad de recargar la página

### ✅ Visualización
- Cards informativos con iconos
- Gráficos de tendencias con Recharts
- Semáforo visual de alertas
- Tabla de historial con estadísticas diarias

### ✅ Seguridad
- Panel de administración protegido
- Vista pública sin restricciones
- Configuración serial solo para admin

### ✅ Almacenamiento
- Historial de las últimas 24 horas
- Resúmenes diarios automáticos
- Registro de mínimos, máximos y promedios

## 🎨 Interfaz

### Tema
- Diseño moderno con gradientes azules
- Responsive (adaptable a móviles y tablets)
- Componentes de shadcn/ui
- Iconos de Lucide React

### Colores del Semáforo
- 🟢 **Verde (SEGURO)**: Distancia > 100cm
- 🟡 **Amarillo (PRECAUCIÓN)**: Distancia 50-100cm
- 🔴 **Rojo (PELIGRO)**: Distancia < 50cm

## 🔧 Solución de Problemas

### El servidor no se conecta al Arduino
1. Verifica que el Arduino esté conectado
2. Confirma el puerto COM en el Administrador de Dispositivos
3. Asegúrate de que ningún otro programa esté usando el puerto serial
4. Verifica que el Baud Rate sea 9600 en ambos lados

### No aparecen datos en el dashboard
1. Verifica que el servidor backend esté ejecutándose
2. Comprueba la conexión WebSocket en la consola del navegador
3. Revisa los logs del servidor en la terminal

### El Arduino no envía datos
1. Verifica las conexiones físicas del sensor
2. Abre el Monitor Serial de Arduino IDE para ver si envía datos
3. Confirma que el código Arduino esté cargado correctamente

## 📝 Notas Importantes

- **Instalación del sensor**: Debe estar fijo, apuntando perpendicularmente a la superficie del agua
- **Protección**: Protege el sensor de la lluvia directa pero mantén línea de visión clara
- **Calibración**: Ajusta `sensorHeightAboveRiverbed` midiendo la distancia real desde el sensor hasta el lecho del río
- **Alimentación**: El Arduino puede alimentarse por USB desde la computadora
- **Prototipo**: Este es un sistema prototipo para pruebas, para producción considera:
  - Módulo WiFi/Ethernet para conexión remota
  - Base de datos persistente
  - Sistema de alertas por SMS/Email
  - Backup de energía

## 📄 Licencia

Este proyecto fue creado para el monitoreo de inundaciones en Riberalta, Bolivia.

## 👥 Soporte

Para configuración y soporte, contacta al administrador del sistema.
