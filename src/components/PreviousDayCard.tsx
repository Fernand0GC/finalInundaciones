import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "lucide-react"
import { useFloodStore } from "@/store/useFloodStore"

export function PreviousDayCard() {
  const previousDayDistance = useFloodStore((state) => state.previousDayDistance)
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold">Día Anterior</CardTitle>
          <Calendar className="h-6 w-6 text-gray-500" />
        </div>
        <CardDescription>Distancia final del día anterior</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          <div className="text-4xl font-bold text-gray-700">
            {previousDayDistance?.toFixed(2) ?? '--'}
          </div>
          <div className="text-lg text-muted-foreground mt-2">cm</div>
        </div>
      </CardContent>
    </Card>
  )
}
