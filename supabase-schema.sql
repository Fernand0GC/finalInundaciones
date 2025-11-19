-- Schema para el Sistema de Control de Inundaciones
-- Ejecuta este script en tu proyecto de Supabase

-- Tabla para datos en tiempo real del sensor
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  distance DECIMAL(10, 2) NOT NULL,
  depth DECIMAL(10, 2) NOT NULL,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('safe', 'warning', 'danger')),
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para consultas rápidas por timestamp
CREATE INDEX idx_sensor_readings_timestamp ON sensor_readings(timestamp DESC);

-- Tabla para registros históricos cada 5 minutos
CREATE TABLE IF NOT EXISTS historical_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  distance DECIMAL(10, 2) NOT NULL,
  depth DECIMAL(10, 2) NOT NULL,
  risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('safe', 'warning', 'danger')),
  timestamp TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para consultas rápidas por timestamp
CREATE INDEX idx_historical_records_timestamp ON historical_records(timestamp DESC);

-- Tabla para resúmenes diarios (mantener compatibilidad)
CREATE TABLE IF NOT EXISTS daily_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  final_distance DECIMAL(10, 2) NOT NULL,
  avg_distance DECIMAL(10, 2) NOT NULL,
  min_distance DECIMAL(10, 2) NOT NULL,
  max_distance DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para consultas rápidas por fecha
CREATE INDEX idx_daily_records_date ON daily_records(date DESC);

-- Tabla para configuración del sistema (Arduino)
CREATE TABLE IF NOT EXISTS system_config (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sensor_height_above_riverbed DECIMAL(10, 2) DEFAULT 500.0,
  danger_threshold DECIMAL(10, 2) DEFAULT 50.0,
  warning_threshold DECIMAL(10, 2) DEFAULT 100.0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar configuración por defecto
INSERT INTO system_config (sensor_height_above_riverbed, danger_threshold, warning_threshold)
VALUES (500.0, 50.0, 100.0)
ON CONFLICT DO NOTHING;

-- Función para limpiar datos antiguos (mantener últimas 24 horas en tiempo real)
CREATE OR REPLACE FUNCTION cleanup_old_sensor_readings()
RETURNS void AS $$
BEGIN
  DELETE FROM sensor_readings 
  WHERE timestamp < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Habilitar Row Level Security (RLS)
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_config ENABLE ROW LEVEL SECURITY;

-- Políticas de acceso público para lectura (Dashboard público)
CREATE POLICY "Permitir lectura pública de sensor_readings"
  ON sensor_readings FOR SELECT
  USING (true);

CREATE POLICY "Permitir lectura pública de historical_records"
  ON historical_records FOR SELECT
  USING (true);

CREATE POLICY "Permitir lectura pública de daily_records"
  ON daily_records FOR SELECT
  USING (true);

CREATE POLICY "Permitir lectura pública de system_config"
  ON system_config FOR SELECT
  USING (true);

-- Políticas de escritura pública (necesarias para el Panel Admin)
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

-- Habilitar Realtime para actualizaciones en tiempo real
ALTER PUBLICATION supabase_realtime ADD TABLE sensor_readings;
ALTER PUBLICATION supabase_realtime ADD TABLE historical_records;

-- Comentarios para documentación
COMMENT ON TABLE sensor_readings IS 'Datos del sensor en tiempo real. Se limpian automáticamente después de 24 horas.';
COMMENT ON TABLE historical_records IS 'Registros históricos guardados cada 5 minutos para análisis a largo plazo.';
COMMENT ON TABLE daily_records IS 'Resúmenes diarios con estadísticas agregadas.';
COMMENT ON TABLE system_config IS 'Configuración del sistema de monitoreo (altura del sensor, umbrales de riesgo).';
