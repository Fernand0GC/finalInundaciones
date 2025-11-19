import { useEffect, memo } from "react"
import { CurrentDistanceCard } from "@/components/CurrentDistanceCard"
import { PreviousDayCard } from "@/components/PreviousDayCard"
import { WaterDepthCard } from "@/components/WaterDepthCard"
import { RiskLevelCard } from "@/components/RiskLevelCard"
import { DistanceChart } from "@/components/DistanceChart"
import { DailyHistoryTable } from "@/components/DailyHistoryTable"
import { Activity } from "lucide-react"
import { useFloodStore } from "@/store/useFloodStore"
import { useaudio } from "@/hooks/useaudio"
import { startDataPolling, stopDataPolling } from "@/services/supabaseData"

// Memoizar componentes de header para evitar re-renders innecesarios
const Header = memo(({ isConnected }: { isConnected: boolean }) => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-4xl font-bold text-gray-900">
          Sistema de Control de Inundaciones
        </h1>
        <p className="text-lg text-gray-600 mt-2">Riberalta, Beni - Bolivia</p>
      </div>
      <div className="flex items-center gap-3">
        <Activity className={isConnected ? "text-green-500 animate-pulse" : "text-gray-400"} size={32} />
        <div>
          <p className="text-sm font-medium text-gray-700">Estado del Sistema</p>
          <p className={`text-sm font-bold ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
            {isConnected ? 'Conectado' : 'Desconectado'}
          </p>
        </div>
      </div>
    </div>
  </div>
))

const Footer = memo(() => (
  <div className="text-center text-sm text-gray-600 pb-4">
    <p>© 2024 Sistema de Monitoreo de Inundaciones - Riberalta</p>
    <p className="mt-1">Datos actualizados cada 5 segundos desde Supabase</p>
  </div>
))

export function Dashboard() {
  const currentData = useFloodStore((state) => state.currentData)
  const isConnected = currentData !== null

  useaudio()

  // Iniciar polling de datos al montar el componente
  useEffect(() => {
    console.log('🚀 Dashboard Público - Polling optimizado cada 5 segundos')
    startDataPolling()

    return () => {
      stopDataPolling()
    }
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Header isConnected={isConnected} />

        {/* Main Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <CurrentDistanceCard />
          </div>
          <PreviousDayCard />
          <WaterDepthCard />
        </div>

        {/* Risk Level */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <RiskLevelCard />
          </div>

          {/* Chart */}
          <div className="lg:col-span-2">
            <DistanceChart />
          </div>
        </div>

        {/* History Table */}
        <DailyHistoryTable />

        {/* Footer */}
        <Footer />
      </div>
    </div>
  )
}
