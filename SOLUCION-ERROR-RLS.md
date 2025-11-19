# 🔧 Solución: Error de Row-Level Security (RLS)

## 🔴 Error Identificado

```
Error al guardar lectura en tiempo real: 
{code: '42501', message: 'new row violates row-level security policy for table "sensor_readings"'}
```

**Causa**: Faltan políticas RLS para permitir INSERT/UPDATE desde el navegador.

---

## ✅ Solución Rápida (5 minutos)

### Paso 1: Ir a Supabase SQL Editor

1. Abre: https://supabase.com/dashboard/project/jelkndmogorqhlpkbrhb/sql
2. Click en **"New Query"**

### Paso 2: Copiar y Pegar este Script

```sql
-- Eliminar políticas antiguas si existen
DROP POLICY IF EXISTS "Permitir inserción pública en sensor_readings" ON sensor_readings;
DROP POLICY IF EXISTS "Permitir inserción pública en historical_records" ON historical_records;
DROP POLICY IF EXISTS "Permitir inserción pública en daily_records" ON daily_records;
DROP POLICY IF EXISTS "Permitir actualización pública de system_config" ON system_config;

-- Crear nuevas políticas de escritura pública
CREATE POLICY "Permitir inserción pública en sensor_readings"
  ON sensor_readings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Permitir inserción pública en historical_records"
  ON historical_records FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Permitir inserción pública en daily_records"
  ON daily_records FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Permitir actualización pública de system_config"
  ON system_config FOR UPDATE
  USING (true)
  WITH CHECK (true);
```

### Paso 3: Ejecutar el Script

1. Click en **"Run"** (o presiona Ctrl+Enter)
2. Deberías ver: **"Success. No rows returned"**

### Paso 4: Verificar las Políticas

Copia y ejecuta este query para verificar:

```sql
SELECT 
  tablename,
  policyname,
  cmd as operation
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('sensor_readings', 'historical_records', 'daily_records', 'system_config')
ORDER BY tablename, policyname;
```

**Deberías ver** algo como:

| tablename | policyname | operation |
|-----------|-----------|-----------|
| sensor_readings | Permitir lectura pública de sensor_readings | SELECT |
| sensor_readings | Permitir inserción pública en sensor_readings | INSERT |
| historical_records | Permitir lectura pública de historical_records | SELECT |
| historical_records | Permitir inserción pública en historical_records | INSERT |
| ... | ... | ... |

---

## 🧪 Probar la Solución

### Paso 1: Volver al Panel Admin

1. Vuelve a tu navegador
2. **Desconecta el Arduino** si está conectado
3. **Recarga la página** (F5)

### Paso 2: Conectar Arduino de Nuevo

1. Click en **"Conectar Arduino"**
2. Selecciona el puerto
3. Abre la consola (F12)

### Paso 3: Verificar Logs

Ahora deberías ver:

```
✅ Dato #1 procesado:
   📏 Distancia: 0.00 cm
   🌊 Profundidad: 500.00 cm
   ⚠️ Riesgo: danger
   💾 Guardado en sensor_readings
✅ Lectura guardada en Supabase (ID: abc-123-def)
```

**Ya NO deberías ver**:
```
❌ Error al guardar lectura en tiempo real: 
{code: '42501', message: 'new row violates row-level security policy...'}
```

---

## 📊 Verificar en Supabase

### Opción 1: Table Editor

1. Ve a: https://supabase.com/dashboard/project/jelkndmogorqhlpkbrhb/editor
2. Selecciona tabla **`sensor_readings`**
3. Deberías ver registros nuevos cada segundo

### Opción 2: SQL Query

```sql
-- Ver últimas 10 lecturas
SELECT 
  id,
  distance,
  depth,
  risk_level,
  timestamp
FROM sensor_readings
ORDER BY timestamp DESC
LIMIT 10;
```

### Opción 3: Contar Registros de Hoy

```sql
SELECT COUNT(*) as total_lecturas_hoy
FROM sensor_readings
WHERE DATE(timestamp) = CURRENT_DATE;
```

---

## 🎯 Qué Hacen las Nuevas Políticas

### 1. **Permitir inserción pública en sensor_readings**
```sql
CREATE POLICY "Permitir inserción pública en sensor_readings"
  ON sensor_readings FOR INSERT
  WITH CHECK (true);
```
✅ Permite que cualquiera inserte datos en `sensor_readings` (necesario para guardar lecturas del Arduino)

### 2. **Permitir inserción pública en historical_records**
```sql
CREATE POLICY "Permitir inserción pública en historical_records"
  ON historical_records FOR INSERT
  WITH CHECK (true);
```
✅ Permite guardar registros históricos cada 5 minutos

### 3. **Permitir inserción pública en daily_records**
```sql
CREATE POLICY "Permitir inserción pública en daily_records"
  ON daily_records FOR INSERT
  WITH CHECK (true);
```
✅ Permite guardar resúmenes diarios

### 4. **Permitir actualización pública de system_config**
```sql
CREATE POLICY "Permitir actualización pública de system_config"
  ON system_config FOR UPDATE
  USING (true)
  WITH CHECK (true);
```
✅ Permite actualizar la configuración desde el Panel Admin

---

## 🔒 ¿Es Seguro?

### Para este Proyecto: ✅ SÍ

**Razones**:
1. Es un proyecto de monitoreo local/privado
2. No hay datos sensibles
3. Solo se guardan lecturas de sensor
4. El Dashboard es público de todos modos

### Para Producción Real: ⚠️ Considerar Mejoras

Si esto fuera un proyecto público/comercial, deberías:
- Implementar autenticación real (Supabase Auth)
- Usar políticas RLS basadas en usuario autenticado
- Separar permisos Admin vs Usuario
- Validar datos antes de insertar

**Para tu caso de uso actual, las políticas públicas son apropiadas.**

---

## 🚨 Problemas Comunes

### Error: "policy already exists"

**Causa**: Ya ejecutaste el script antes

**Solución**: Ignora el error o usa `DROP POLICY IF EXISTS` primero

### Error: "permission denied for table"

**Causa**: Usuario de Supabase no tiene permisos

**Solución**: Asegúrate de estar ejecutando como propietario de la base de datos

### Los datos aún no se guardan

**Verifica**:
1. ¿Ejecutaste el script SQL correctamente?
2. ¿Recargaste la página del navegador (F5)?
3. ¿La consola muestra el error 42501 todavía?
4. ¿El `.env` tiene las credenciales correctas?

---

## 📁 Archivo Alternativo

También puedes ejecutar el archivo:
**`agregar-politicas-rls.sql`**

Contiene el mismo script con comentarios adicionales.

---

## ✅ Checklist Final

Después de aplicar esta solución:

- [ ] Script SQL ejecutado sin errores
- [ ] Políticas verificadas en pg_policies
- [ ] Página recargada (F5)
- [ ] Arduino reconectado
- [ ] Consola NO muestra error 42501
- [ ] Consola muestra "✅ Lectura guardada en Supabase"
- [ ] Table Editor muestra registros nuevos
- [ ] Dashboard público muestra datos

---

**¡Una vez aplicado este script, el sistema funcionará completamente!** 🎉

Los datos se guardarán en Supabase cada segundo y podrás verlos en el Dashboard público.
