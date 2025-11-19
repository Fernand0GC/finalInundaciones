# 🔍 Diagnóstico de Conexión Arduino

## ✅ Mejoras Aplicadas

### 1. **Logs Detallados en Consola**

Ahora el sistema muestra logs muy detallados en la consola del navegador (F12):

```
🔌 Iniciando conexión con Arduino...
🔑 Verificando conexión a Supabase...
✅ Supabase conectado correctamente
🔧 Cargando configuración del sistema desde Supabase...
✅ Configuración cargada: {sensorHeightAboveRiverbed: 500, dangerThreshold: 50, warningThreshold: 100}
📱 Solicitando permiso para acceder al puerto serial...
🔓 Abriendo puerto serial (9600 baud)...
✅ Puerto serial abierto exitosamente
👂 Escuchando datos del Arduino...
```

Cada vez que llega un dato del Arduino:
```
📥 Arduino dice: "123.45"
✅ Dato #1 procesado:
   📏 Distancia: 123.45 cm
   🌊 Profundidad: 376.55 cm
   ⚠️ Riesgo: safe
   💾 Guardado en sensor_readings
```

Cada 5 minutos:
```
   📅 Guardado en historical_records (cada 5 min)
```

### 2. **Monitor de Datos en Tiempo Real (Panel Admin)**

Cuando el Arduino está conectado, verás:
- ✅ **Card verde con borde** mostrando:
  - 📏 Distancia actual
  - 🌊 Profundidad calculada
  - ⚠️ Nivel de riesgo (SEGURO/PRECAUCIÓN/PELIGRO)
  - 🕐 Timestamp de última lectura

### 3. **Panel de Configuración**

Ahora puedes ajustar la configuración directamente desde el Panel Admin:
- **Altura del sensor**: Distancia desde el sensor al fondo del río
- **Umbral de peligro**: Distancia mínima antes de PELIGRO
- **Umbral de precaución**: Distancia mínima antes de PRECAUCIÓN

Estos valores se guardan en Supabase y se cargan automáticamente al conectar el Arduino.

---

## 🔍 Cómo Diagnosticar Problemas

### Paso 1: Abrir la Consola del Navegador

1. Presiona **F12** (o click derecho → Inspeccionar)
2. Ve a la pestaña **Console**
3. Mantén la consola abierta mientras conectas el Arduino

### Paso 2: Conectar Arduino

1. En el Panel Admin, click en **"Conectar Arduino"**
2. Observa los logs en la consola

### Paso 3: Interpretación de Logs

#### ✅ **Conexión Exitosa**

Deberías ver algo como esto:
```
🔌 Iniciando conexión con Arduino...
🔑 Verificando conexión a Supabase...
✅ Supabase conectado correctamente
🔧 Cargando configuración del sistema desde Supabase...
✅ Configuración cargada: {sensorHeightAboveRiverbed: 500, ...}
📱 Solicitando permiso para acceder al puerto serial...
🔓 Abriendo puerto serial (9600 baud)...
✅ Puerto serial abierto exitosamente
👂 Escuchando datos del Arduino...
```

Luego, cada segundo:
```
📥 Arduino dice: "123.45"
✅ Dato #1 procesado:
   📏 Distancia: 123.45 cm
   🌊 Profundidad: 376.55 cm
   ⚠️ Riesgo: safe
   💾 Guardado en sensor_readings
```

#### ❌ **Problemas Comunes**

**1. Error de Supabase**
```
❌ Error de conexión a Supabase: [error message]
```
**Solución**: Verifica que ejecutaste el `supabase-schema.sql` y que el `.env` tenga las credenciales correctas.

**2. No se seleccionó puerto**
```
❌ No se seleccionó ningún puerto
```
**Solución**: Cuando aparece el diálogo, debes seleccionar el puerto COM del Arduino.

**3. No llegan datos**
```
✅ Puerto serial abierto exitosamente
👂 Escuchando datos del Arduino...
(sin más mensajes)
```
**Posibles causas**:
- Arduino no está enviando datos por Serial
- Baud rate incorrecto (debe ser 9600)
- Cable USB defectuoso
- Arduino no tiene código cargado

**4. Datos no válidos**
```
📥 Arduino dice: "abc"
⚠️ No es un número válido: "abc"
```
**Solución**: El Arduino debe enviar solo números (la distancia en cm), uno por línea.

---

## 🧪 Código de Prueba para Arduino

Si no estás seguro de que tu Arduino esté funcionando, carga este código de prueba:

```cpp
void setup() {
  Serial.begin(9600); // IMPORTANTE: 9600 baud
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // Enviar un valor de prueba
  Serial.println(123.45);
  
  // Parpadear LED para confirmar que está funcionando
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}
```

Carga este código y conecta desde el Panel Admin. Deberías ver en la consola:
```
📥 Arduino dice: "123.45"
✅ Dato #1 procesado:
   📏 Distancia: 123.45 cm
   ...
📥 Arduino dice: "123.45"
✅ Dato #2 procesado:
   📏 Distancia: 123.45 cm
   ...
```

---

## 🎯 Checklist de Verificación

Antes de reportar un problema, verifica:

### Arduino
- [ ] Arduino está conectado por USB
- [ ] LED del Arduino enciende (tiene alimentación)
- [ ] Código Arduino está cargado
- [ ] Código Arduino usa `Serial.begin(9600)`
- [ ] Código Arduino hace `Serial.println(distancia)`
- [ ] Monitor Serial del Arduino IDE muestra datos (si está abierto, CIÉRRALO)

### Navegador
- [ ] Usas Chrome, Edge u Opera (NO Firefox/Safari)
- [ ] Consola del navegador abierta (F12)
- [ ] No hay errores en consola al cargar la página

### Supabase
- [ ] Ejecutaste `supabase-schema.sql` completamente
- [ ] Tablas `sensor_readings`, `historical_records`, `system_config` existen
- [ ] Al menos un registro en `system_config`
- [ ] Credenciales en `.env` son correctas

### Conexión
- [ ] Aparece el diálogo de selección de puerto
- [ ] Seleccionas el puerto correcto (ej: COM3, COM4, etc.)
- [ ] Logs muestran "✅ Puerto serial abierto exitosamente"
- [ ] Logs muestran "📥 Arduino dice: ..." cada segundo

---

## 📊 Verificar Datos en Supabase

### Opción 1: Table Editor

1. Ve a https://supabase.com/dashboard/project/jelkndmogorqhlpkbrhb
2. Click en **Table Editor**
3. Selecciona `sensor_readings`
4. Deberías ver registros nuevos cada segundo (mientras Arduino está conectado)

### Opción 2: SQL Editor

```sql
-- Ver últimas 10 lecturas
SELECT * FROM sensor_readings 
ORDER BY timestamp DESC 
LIMIT 10;

-- Contar lecturas de hoy
SELECT COUNT(*) FROM sensor_readings 
WHERE DATE(timestamp) = CURRENT_DATE;

-- Ver configuración actual
SELECT * FROM system_config;
```

---

## 🚨 Errores Específicos y Soluciones

### "Cannot read properties of undefined (reading 'map')"
**Estado**: ✅ CORREGIDO
**Solución aplicada**: Validación de arrays en componentes

### "Arduino desconectado" pero seleccioné el puerto
**Causas posibles**:
1. Arduino no envía datos → Verifica código Arduino
2. Error de Supabase → Verifica configuración en Supabase
3. Puerto incorrecto → Prueba con otro puerto COM

**Diagnóstico**: Revisa los logs en consola del navegador

### "No se guardan datos en Supabase"
**Verifica**:
1. Logs muestran "💾 Guardado en sensor_readings"?
2. Si NO aparece ese log → Error de conexión a Supabase
3. Si SÍ aparece → Verifica en Supabase Table Editor

---

## 📞 Información para Soporte

Si sigues teniendo problemas, proporciona:

1. **Screenshot de la consola del navegador** (F12 → Console)
2. **Navegador y versión** (ej: Chrome 120)
3. **Sistema operativo** (Windows/Mac/Linux)
4. **Código del Arduino** que estás usando
5. **Screenshot del Table Editor** de Supabase (sensor_readings)

---

## ✅ Sistema Funcionando Correctamente

Sabrás que todo funciona bien cuando:

1. ✅ Consola muestra logs cada segundo
2. ✅ Monitor de Datos en Tiempo Real aparece en Panel Admin
3. ✅ Los valores cambian en tiempo real
4. ✅ Table Editor de Supabase muestra nuevos registros
5. ✅ Dashboard público muestra los datos (actualiza cada 2 seg)

---

**¡Con estos logs y validaciones podrás identificar exactamente dónde está el problema!** 🎯
