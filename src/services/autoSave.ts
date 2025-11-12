import { supabase } from '@/lib/supabase'
import { useFloodStore } from '@/store/useFloodStore'

let intervalId: number | null = null

// Calcular registro diario desde realtimeHistory
function calculateDailyRecord() {
  const { realtimeHistory } = useFloodStore.getState()
  
  if (realtimeHistory.length === 0) {
    console.log('⚠️ No hay datos en realtimeHistory para calcular')
    return null
  }

  // Filtrar solo datos de hoy
  const today = new Date().toISOString().split('T')[0]
  const todayData = realtimeHistory.filter(record => {
    const recordDate = new Date(record.timestamp).toISOString().split('T')[0]
    return recordDate === today
  })

  if (todayData.length === 0) {
    console.log('⚠️ No hay datos del día de hoy en realtimeHistory')
    return null
  }

  // Calcular estadísticas
  const distances = todayData.map(d => d.distance)
  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length
  const minDistance = Math.min(...distances)
  const maxDistance = Math.max(...distances)
  const finalDistance = distances[distances.length - 1] // Última medición

  return {
    date: today,
    finalDistance,
    avgDistance,
    minDistance,
    maxDistance
  }
}

// Guardar datos en Supabase
async function saveToSupabase() {
  // Intentar primero desde dailyRecords (si existe)
  const { dailyRecords } = useFloodStore.getState()
  const today = new Date().toISOString().split('T')[0]
  let todayRecord = dailyRecords.find(r => r.date === today)

  // Si no hay en dailyRecords, calcularlo desde realtimeHistory
  if (!todayRecord) {
    console.log('📊 Calculando registro diario desde realtimeHistory...')
    const calculatedRecord = calculateDailyRecord()
    if (!calculatedRecord) {
      console.log('⚠️ No hay datos para guardar')
      return
    }
    todayRecord = calculatedRecord
  }

  try {

const { error } = await supabase
  .from('daily_records')
  .insert(
    { date: todayRecord.date,
        final_distance: todayRecord.finalDistance,
        avg_distance: todayRecord.avgDistance,
        min_distance: todayRecord.minDistance,
        max_distance: todayRecord.maxDistance
     },
  )
  .select()

    if (error) throw error
    
    console.log('✅ Datos guardados en Supabase:')
    console.log(`   📅 Fecha: ${todayRecord.date}`)
    console.log(`   📏 Final: ${todayRecord.finalDistance.toFixed(2)} cm`)
    console.log(`   📊 Promedio: ${todayRecord.avgDistance.toFixed(2)} cm`)
    console.log(`   ⬇️ Mínimo: ${todayRecord.minDistance.toFixed(2)} cm`)
    console.log(`   ⬆️ Máximo: ${todayRecord.maxDistance.toFixed(2)} cm`)
  } catch (error) {
    console.error('❌ Error al guardar en Supabase:', error)
  }
}

// Iniciar guardado automático cada 10 minutos
export function startAutoSave() {
  if (intervalId) {
    console.log('⚠️ El guardado automático ya está iniciado')
    return
  }

  // Guardar inmediatamente al iniciar
  console.log('🚀 Iniciando guardado automático...')
  saveToSupabase()
  
  // Configurar intervalo cada 10 minutos
  intervalId = setInterval(() => {
    console.log('⏰ Ejecutando guardado automático...')
    saveToSupabase()
  }, 600000) // 10 minutos = 600,000 ms

  console.log('✅ Guardado automático configurado (cada 10 minutos)')
}

// Detener guardado automático
export function stopAutoSave() {
  if (intervalId) {
    clearInterval(intervalId)
    intervalId = null
    console.log('⏹️ Guardado automático detenido')
  }
}