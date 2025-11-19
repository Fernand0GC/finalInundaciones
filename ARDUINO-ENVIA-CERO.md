# 🔧 Solución: Arduino Envía 0.00

## ✅ Problema Corregido

**Antes**: El sistema rechazaba lecturas de 0.00 cm  
**Ahora**: Acepta 0.00 pero muestra advertencias en consola

---

## 📊 Situación Actual

Tu Arduino está enviando `0.00` constantemente, lo cual indica que:

```
📥 Arduino dice: "0.00"
⚠️ ADVERTENCIA: Distancia = 0 cm
   Posibles causas:
   - Sensor HC-SR04 no conectado correctamente
   - Objeto muy cerca del sensor (< 2 cm)
   - Error en el código Arduino
   Esta lectura SE GUARDARÁ en Supabase como 0 cm
```

---

## 🔍 Diagnóstico

### ✅ Lo que SÍ funciona:
- ✅ Conexión Arduino → Navegador (Web Serial API)
- ✅ Lectura de datos del puerto serial
- ✅ Conexión a Supabase
- ✅ Carga de configuración

### ⚠️ Lo que NO funciona:
- ❌ Sensor HC-SR04 no está enviando datos correctos
- ❌ Arduino envía 0.00 en lugar de la distancia real

---

## 🛠️ Soluciones

### Opción 1: Verificar Conexiones del Sensor

El sensor HC-SR04 debe estar conectado así:

```
HC-SR04 Pin  →  Arduino Pin
━━━━━━━━━━━━━━━━━━━━━━━━━━
VCC          →  5V
GND          →  GND
TRIG         →  Pin 9 (digital)
ECHO         →  Pin 10 (digital)
```

**Verifica**:
1. Cables bien conectados (sin falsos contactos)
2. Sensor alimentado (5V y GND conectados)
3. TRIG y ECHO en los pines correctos

---

### Opción 2: Código de Prueba del Sensor

Carga este código en tu Arduino para probar el sensor:

```cpp
#define TRIG_PIN 9
#define ECHO_PIN 10

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_BUILTIN, OUTPUT);
  
  Serial.println("Iniciando sensor HC-SR04...");
}

void loop() {
  // Limpiar TRIG
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  
  // Pulso de 10 microsegundos en TRIG
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  // Leer ECHO (tiempo en microsegundos)
  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // timeout 30ms
  
  // Calcular distancia en cm
  float distance;
  
  if (duration == 0) {
    // No se recibió eco (timeout)
    Serial.println("ERROR: No hay eco del sensor");
    distance = 0;
  } else {
    // Velocidad del sonido: 343 m/s = 0.0343 cm/µs
    // Distancia = (tiempo * velocidad) / 2
    distance = (duration * 0.0343) / 2;
  }
  
  // Enviar por serial
  Serial.print("Distancia: ");
  Serial.print(distance);
  Serial.println(" cm");
  
  // Parpadear LED si funciona bien
  if (distance > 0 && distance < 400) {
    digitalWrite(LED_BUILTIN, HIGH);
    delay(100);
    digitalWrite(LED_BUILTIN, LOW);
  }
  
  delay(900); // Total 1 segundo por lectura
}
```

---

### Opción 3: Usar el Monitor Serial del Arduino IDE

1. Carga el código de arriba
2. Abre **Arduino IDE** → **Herramientas** → **Monitor Serial**
3. Asegúrate que esté en **9600 baud**
4. Deberías ver:

```
Distancia: 0 cm
ERROR: No hay eco del sensor
```
o
```
Distancia: 123.45 cm
Distancia: 124.12 cm
Distancia: 123.89 cm
```

**Si solo ves "ERROR: No hay eco del sensor"**:
- ❌ Sensor desconectado o defectuoso
- ❌ Pines TRIG/ECHO intercambiados
- ❌ Cables sueltos

**Si ves distancias reales**:
- ✅ Sensor funciona bien
- ✅ Puedes cerrar Arduino IDE y conectar desde el navegador

---

### Opción 4: Código Arduino Simplificado (Solo para Web App)

Si el sensor ya funciona bien en el Monitor Serial, usa este código limpio:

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
  
  // Echo
  long duration = pulseIn(ECHO_PIN, HIGH, 30000);
  
  // Calcular distancia
  float distance = (duration * 0.0343) / 2;
  
  // Enviar SOLO el número (sin texto adicional)
  Serial.println(distance);
  
  delay(1000); // 1 segundo
}
```

**IMPORTANTE**: El código debe enviar **SOLO el número**, no texto adicional:
- ✅ Correcto: `123.45`
- ❌ Incorrecto: `Distancia: 123.45 cm`

---

## 🔍 Verificación Final

### Paso 1: Arduino IDE

1. Abre Monitor Serial (9600 baud)
2. Deberías ver números cambiando:
   ```
   123.45
   124.12
   123.89
   ```
3. Acerca/aleja un objeto del sensor
4. Los números deben cambiar

### Paso 2: Cerrar Arduino IDE

**MUY IMPORTANTE**: Cierra completamente Arduino IDE antes de conectar desde el navegador.

Razón: Solo una aplicación puede usar el puerto COM a la vez.

### Paso 3: Conectar desde Web App

1. Ve al Panel Admin
2. Presiona F12 (consola)
3. Click "Conectar Arduino"
4. Selecciona el puerto COM
5. Observa la consola

**Si funciona bien verás**:
```
📥 Arduino dice: "123.45"
✅ Dato #1 procesado:
   📏 Distancia: 123.45 cm
   🌊 Profundidad: 376.55 cm
   ⚠️ Riesgo: safe
   💾 Guardado en sensor_readings
```

**Si sigue enviando 0.00**:
```
📥 Arduino dice: "0.00"
⚠️ ADVERTENCIA: Distancia = 0 cm
   Posibles causas:
   - Sensor HC-SR04 no conectado correctamente
   ...
```

---

## 📊 Verificar en Supabase

Ahora los datos **SÍ se guardan** (incluso si son 0):

1. Ve a: https://supabase.com/dashboard/project/jelkndmogorqhlpkbrhb
2. Table Editor → `sensor_readings`
3. Deberías ver registros con `distance: 0`

Para verificar con SQL:
```sql
SELECT * FROM sensor_readings 
ORDER BY timestamp DESC 
LIMIT 10;
```

---

## 🎯 Resumen de Cambios Aplicados

### 1. ✅ Error de UUID Corregido
- **Antes**: Usaba `id = 1` (número)
- **Ahora**: Usa UUID correcto del registro

### 2. ✅ Validación de 0 Ajustada
- **Antes**: Rechazaba distance = 0
- **Ahora**: Acepta 0 pero muestra advertencias detalladas

### 3. ✅ Los Datos SE GUARDAN
- Incluso con distance = 0
- Verás los registros en Supabase
- Aparecerán en el Dashboard público

---

## ⚡ Acción Inmediata

1. **Cierra Arduino IDE** si está abierto
2. Carga el **código de prueba** del sensor
3. Abre **Monitor Serial** (9600 baud)
4. Verifica que veas distancias reales
5. **Cierra Arduino IDE**
6. Conecta desde el **Panel Admin**
7. Observa la **consola del navegador** (F12)

---

## 📞 Si Sigue Sin Funcionar

**Problema**: Monitor Serial muestra "ERROR: No hay eco del sensor"

**Causas más comunes**:
1. Pines TRIG/ECHO intercambiados
2. Cable GND suelto
3. Sensor HC-SR04 defectuoso
4. Cables con falso contacto

**Solución**:
- Verifica cada conexión con multímetro
- Prueba con otro sensor HC-SR04
- Asegúrate de usar pines digitales (9 y 10)

---

**¡Con estos cambios, los datos ahora SÍ se guardan en Supabase!** 🎉

Solo necesitas asegurarte de que el sensor HC-SR04 esté funcionando correctamente.
