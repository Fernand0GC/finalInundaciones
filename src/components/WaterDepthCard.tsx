import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Waves } from "lucide-react"
import { useFloodStore } from "@/store/useFloodStore"

export function WaterDepthCard() {
  const currentData = useFloodStore((state) => state.currentData)
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold">Profundidad Estimada</CardTitle>
          <Waves className="h-6 w-6 text-blue-400" />
        </div>
        <CardDescription>Profundidad del agua desde el lecho</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <div className="text-4xl font-bold text-blue-500">
            {currentData?.depth?.toFixed(2) ?? '--'}
          </div>
          <div className="text-lg text-muted-foreground mt-2">metros</div>
        </div>
      </CardContent>
    </Card>
  )
}
