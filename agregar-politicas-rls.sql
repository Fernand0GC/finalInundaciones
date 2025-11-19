-- ============================================
-- SCRIPT PARA AGREGAR POLÍTICAS RLS FALTANTES
-- ============================================
-- Ejecuta este script en Supabase SQL Editor
-- https://supabase.com/dashboard/project/jelkndmogorqhlpkbrhb/sql

-- Eliminar políticas antiguas si existen (por si las ejecutaste antes)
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

-- Verificar que las políticas se crearon correctamente
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as operation,
  CASE 
    WHEN qual IS NOT NULL THEN 'Con condición'
    ELSE 'Sin condición (permite todo)'
  END as condition
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('sensor_readings', 'historical_records', 'daily_records', 'system_config')
ORDER BY tablename, policyname;
