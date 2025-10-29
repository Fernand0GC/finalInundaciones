import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Droplet } from "lucide-react"
import { useFloodStore } from "@/store/useFloodStore"

export function CurrentDistanceCard() {
  const currentData = useFloodStore((state) => state.currentData)
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold">Distancia Actual</CardTitle>
          <Droplet className="h-8 w-8 text-blue-500" />
        </div>
        <CardDescription>Del sensor al nivel del agua</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <div className="text-6xl font-bold text-blue-600">
            {currentData?.distance?.toFixed(2) ?? '--'}
          </div>
          <div className="text-2xl text-muted-foreground mt-2">centímetros</div>
          {currentData && (
            <div className="mt-4 text-sm text-muted-foreground">
              Última actualización: {new Date(currentData.timestamp).toLocaleTimeString('es-ES')}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
