import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { useFloodStore } from "@/store/useFloodStore"

export function DistanceChart() {
  const realtimeHistory = useFloodStore((state) => state.realtimeHistory)
  
  const chartData = realtimeHistory.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }),
    distance: item.distance,
    depth: item.depth * 100, // Convert to cm for better visualization
  }))
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Tendencia de Distancia en Tiempo Real</CardTitle>
        <CardDescription>Últimas mediciones del sensor ultrasónico</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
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
        </div>
      </CardContent>
    </Card>
  )
}
