import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useFloodStore } from "@/store/useFloodStore"
import { useMemo } from "react"

export function DistanceChart() {
  const historicalRecords = useFloodStore((state) => state.historicalRecords)

  // Memoizar datos del gráfico para evitar recalcular en cada render
  // Limitado a 30 puntos para mejor rendimiento
  const chartData = useMemo(() => {
    return (historicalRecords || []).slice(-30).map((item) => ({
      time: new Date(item.timestamp).toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit'
      }),
      distance: item.distance,
      depth: item.depth,
    }))
  }, [historicalRecords])

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Historial de Mediciones (Cada 5 min)</CardTitle>
        <CardDescription>
          {chartData.length === 0
            ? "Esperando datos históricos..."
            : `Últimas ${chartData.length} mediciones`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>No hay datos históricos disponibles. Los datos se guardan cada 5 minutos.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="time"
                  style={{ fontSize: '12px' }}
                />
                <YAxis
                  label={{ value: 'Distancia (cm)', angle: -90, position: 'insideLeft' }}
                  style={{ fontSize: '12px' }}
                />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="distance"
                  stroke="#3b82f6"
                  name="Distancia al agua"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
