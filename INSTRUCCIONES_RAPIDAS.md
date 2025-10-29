# 🚀 Instrucciones Rápidas - Sistema de Control de Inundaciones

## ✅ Sistema Ya Iniciado

**Backend**: ✅ Corriendo en `http://localhost:3001`
**Frontend**: ✅ Corriendo en `http://localhost:5173`

## 🔗 Accesos

### 1. Dashboard Público (YA ABIERTO)
**URL**: `http://localhost:5173`
- Muestra datos en tiempo real
- No requiere login
- Vista para el público general

### 2. Panel de Administración
**URL**: `http://localhost:5173/login`
- **Usuario**: `admin`
- **Contraseña**: `admin123`

## ⚡ Pasos Siguientes

### Para conectar el Arduino:

1. **Conecta el Arduino** a un puerto USB de tu computadora

2. **Verifica el puerto COM**:
   - Abre el Administrador de Dispositivos de Windows
   - Busca "Puertos (COM y LPT)"
   - Anota el puerto del Arduino (ej: COM3, COM4, etc.)

3. **Configura en el panel Admin**:
   - Ve a `http://localhost:5173/login`
   - Inicia sesión con admin/admin123
   - Ingresa el puerto COM que anotaste
   - Deja el Baud Rate en 9600
   - Click en "Guardar Configuración"
   - Click en "Conectar al Puerto Serial"

4. **Verifica la conexión**:
   - Si todo está bien, verás "Sensor conectado" en verde
   - Los datos comenzarán a aparecer en el dashboard público

## 🎯 Lo Que Verás

### En el Dashboard Público:
- **Card Grande**: Distancia actual del agua al sensor (en cm)
- **Día Anterior**: Última distancia registrada del día previo
- **Profundidad Estimada**: Cálculo de la profundidad del agua
- **Semáforo de Riesgo**: 
  - 🟢 Verde = Seguro (>100cm)
  - 🟡 Amarillo = Precaución (50-100cm)
  - 🔴 Rojo = Peligro (<50cm)
- **Gráfico**: Tendencia de las últimas mediciones
- **Tabla**: Historial diario con estadísticas

## 🔧 Ajustes Importantes

### Edita `server/server.js` para ajustar:

**Línea 48** - Altura del sensor (en cm):
```javascript
const sensorHeightAboveRiverbed = 500 // AJUSTA según tu instalación real
```

**Líneas 28-35** - Umbrales de alerta:
```javascript
if (distance < 50) return 'danger'      // Menos de 50cm = PELIGRO
if (distance < 100) return 'warning'    // 50-100cm = PRECAUCIÓN
return 'safe'                           // Más de 100cm = SEGURO
```

Después de cambiar, **reinicia el servidor backend**:
1. En la terminal del servidor, presiona `Ctrl+C`
2. Ejecuta nuevamente: `node server.js`

## 📱 Uso Diario

1. **Mantén ambas terminales abiertas** (backend y frontend)
2. **El dashboard público** se actualiza automáticamente cada segundo
3. **No cierres las ventanas** de las terminales mientras uses el sistema
4. **Puedes abrir múltiples navegadores** y todos verán los mismos datos en tiempo real

## 🛑 Para Detener el Sistema

1. En la terminal del **Frontend**: presiona `Ctrl+C`
2. En la terminal del **Backend**: presiona `Ctrl+C`

## 🔄 Para Reiniciar

```bash
# Terminal 1 - Backend
cd server
node server.js

# Terminal 2 - Frontend  
npm run dev
```

## ❓ Problemas Comunes

### "No hay datos en el dashboard"
- Verifica que el Arduino esté conectado
- Revisa que configuraste el puerto COM correcto en Admin
- Mira los logs de la terminal del backend para ver errores

### "Serial port error"
- Cierra el Monitor Serial de Arduino IDE si está abierto
- Verifica que el puerto COM sea el correcto
- Intenta desconectar y volver a conectar el Arduino

### "WebSocket disconnected"
- Verifica que el servidor backend esté corriendo
- Recarga la página del navegador

## 📞 Siguiente Paso

**Ve al dashboard público en tu navegador y luego conecta el Arduino siguiendo los pasos del Panel Admin!**

---

💡 **Tip**: Mantén abierto el README.md principal para instrucciones detalladas.
