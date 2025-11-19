import { supabase } from '@/lib/supabase'
import { useFloodStore, type WaterData, type HistoricalRecord, type DailyRecord } from '@/store/useFloodStore'
import { playDangerAlert, playWarningAlert, preloadAlertSound } from './alertSound'

let pollingInterval: ReturnType<typeof setInterval> | null = null
let isPolling = false // Prevenir polling concurrente
let lastRiskLevel: 'safe' | 'warning' | 'danger' | null = null

// Cache simple para evitar queries redundantes
let lastFetchTime = 0
let cachedReading: WaterData | null = null
const CACHE_DURATION = 3000 // 3 segundos de cache

// Obtener la lectura más reciente del sensor (optimizado con cache)
export async function fetchLatestReading(): Promise<WaterData | null> {
    try {
        // Usar cache si está disponible
        const now = Date.now()
        if (cachedReading && (now - lastFetchTime < CACHE_DURATION)) {
            return cachedReading
        }

        const { data, error } = await supabase
            .from('sensor_readings')
            .select('distance,depth,risk_level,timestamp')
            .order('timestamp', { ascending: false })
            .limit(1)
            .single()

        if (error) {
            console.error('Error al obtener última lectura:', error)
            return cachedReading // Retornar cache en caso de error
        }

        if (data) {
            const reading = {
                distance: data.distance,
                depth: data.depth,
                riskLevel: data.risk_level as 'safe' | 'warning' | 'danger',
                timestamp: new Date(data.timestamp),
            }

            // Reproducir alerta de sonido si cambia a peligro o precaución
            if (reading.riskLevel === 'danger' && lastRiskLevel !== 'danger') {
                playDangerAlert()
            } else if (reading.riskLevel === 'warning' && lastRiskLevel !== 'warning' && lastRiskLevel !== 'danger') {
                playWarningAlert()
            }

            lastRiskLevel = reading.riskLevel
            cachedReading = reading
            lastFetchTime = now

            return reading
        }

        return cachedReading
    } catch (err) {
        console.error('Error al consultar Supabase:', err)
        return cachedReading
    }
}

// Obtener registros históricos (reducido para mejor rendimiento)
export async function fetchHistoricalRecords(): Promise<HistoricalRecord[]> {
    try {
        // Solo últimas 12 horas en lugar de 24 para reducir carga
        const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString()

        const { data, error } = await supabase
            .from('historical_records')
            .select('id,distance,depth,risk_level,timestamp')
            .gte('timestamp', twelveHoursAgo)
            .order('timestamp', { ascending: false })
            .limit(72) // 12 horas * 12 registros/hora = 72 registros

        if (error) {
            console.error('Error al obtener registros históricos:', error)
            return []
        }

        return data.map(record => ({
            id: record.id,
            distance: record.distance,
            depth: record.depth,
            riskLevel: record.risk_level as 'safe' | 'warning' | 'danger',
            timestamp: record.timestamp,
        }))
    } catch (err) {
        console.error('Error al consultar registros históricos:', err)
        return []
    }
}

// Obtener resúmenes diarios (últimos 30 días)
export async function fetchDailyRecords(): Promise<DailyRecord[]> {
    try {
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

        const { data, error } = await supabase
            .from('daily_records')
            .select('*')
            .gte('date', thirtyDaysAgo)
            .order('date', { ascending: false })

        if (error) {
            console.error('Error al obtener registros diarios:', error)
            return []
        }

        return data.map(record => ({
            date: record.date,
            finalDistance: record.final_distance,
            avgDistance: record.avg_distance,
            minDistance: record.min_distance,
            maxDistance: record.max_distance,
        }))
    } catch (err) {
        console.error('Error al consultar registros diarios:', err)
        return []
    }
}

// Obtener distancia del día anterior
export async function fetchPreviousDayDistance(): Promise<number | null> {
    try {
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const yesterdayDate = yesterday.toISOString().split('T')[0]

        const { data, error } = await supabase
            .from('daily_records')
            .select('final_distance')
            .eq('date', yesterdayDate)
            .single()

        if (error || !data) {
            return null
        }

        return data.final_distance
    } catch (err) {
        console.error('Error al consultar distancia del día anterior:', err)
        return null
    }
}

// Iniciar polling optimizado (cada 5 segundos) para el Dashboard público
export function startDataPolling() {
    if (pollingInterval) {
        console.log('⚠️ Polling ya está activo')
        return
    }

    console.log('🚀 Iniciando polling optimizado de datos cada 5 segundos...')

    // Precargar sonido de alerta
    preloadAlertSound()

    // Primera carga inmediata
    loadDashboardData()

    // Polling cada 5 segundos (optimizado para reducir carga)
    pollingInterval = setInterval(async () => {
        // Prevenir polling concurrente
        if (isPolling) {
            console.log('⏭️ Omitiendo polling - petición anterior aún en curso')
            return
        }

        isPolling = true
        try {
            const latestReading = await fetchLatestReading()
            if (latestReading) {
                useFloodStore.getState().setCurrentData(latestReading)
            }
        } finally {
            isPolling = false
        }
    }, 5000) // 5 segundos en lugar de 2 (reduce carga en 60%)

    // Cargar datos históricos y diarios cada 60 segundos (reducido de 30)
    setInterval(() => {
        loadHistoricalAndDailyData()
    }, 60000) // 1 minuto
}

// Detener polling
export function stopDataPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval)
        pollingInterval = null
        console.log('⏹️ Polling detenido')
    }
}

// Cargar todos los datos del dashboard
async function loadDashboardData() {
    const [latestReading, historicalRecords, dailyRecords, previousDayDistance] = await Promise.all([
        fetchLatestReading(),
        fetchHistoricalRecords(),
        fetchDailyRecords(),
        fetchPreviousDayDistance(),
    ])

    const { setCurrentData, setHistoricalRecords, setDailyRecords, setPreviousDayDistance } = useFloodStore.getState()

    if (latestReading) {
        setCurrentData(latestReading)
    }

    setHistoricalRecords(historicalRecords)
    setDailyRecords(dailyRecords)

    if (previousDayDistance !== null) {
        setPreviousDayDistance(previousDayDistance)
    }

    console.log('✅ Datos del dashboard cargados')
}

// Cargar solo históricos y diarios (más ligero)
async function loadHistoricalAndDailyData() {
    const [historicalRecords, dailyRecords, previousDayDistance] = await Promise.all([
        fetchHistoricalRecords(),
        fetchDailyRecords(),
        fetchPreviousDayDistance(),
    ])

    const { setHistoricalRecords, setDailyRecords, setPreviousDayDistance } = useFloodStore.getState()

    setHistoricalRecords(historicalRecords)
    setDailyRecords(dailyRecords)

    if (previousDayDistance !== null) {
        setPreviousDayDistance(previousDayDistance)
    }
}

// Suscribirse a cambios en tiempo real usando Supabase Realtime
export function subscribeToRealtimeChanges() {
    const channel = supabase
        .channel('sensor-readings-changes')
        .on(
            'postgres_changes',
            {
                event: 'INSERT',
                schema: 'public',
                table: 'sensor_readings',
            },
            (payload) => {
                console.log('🔔 Nueva lectura recibida:', payload.new)
                const newReading: WaterData = {
                    distance: payload.new.distance,
                    depth: payload.new.depth,
                    riskLevel: payload.new.risk_level as 'safe' | 'warning' | 'danger',
                    timestamp: new Date(payload.new.timestamp),
                }
                useFloodStore.getState().setCurrentData(newReading)
            }
        )
        .subscribe()

    return channel
}
