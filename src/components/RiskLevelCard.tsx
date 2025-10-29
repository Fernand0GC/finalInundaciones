import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"
import { useFloodStore } from "@/store/useFloodStore"
import { cn } from "@/lib/utils"

export function RiskLevelCard() {
  const currentData = useFloodStore((state) => state.currentData)
  
  const getRiskColor = (risk: string | undefined) => {
    switch (risk) {
      case 'safe':
        return 'bg-green-500'
      case 'warning':
        return 'bg-yellow-500'
      case 'danger':
        return 'bg-red-500'
      default:
        return 'bg-gray-400'
    }
  }
  
  const getRiskText = (risk: string | undefined) => {
    switch (risk) {
      case 'safe':
        return 'SEGURO'
      case 'warning':
        return 'PRECAUCIÓN'
      case 'danger':
        return 'PELIGRO'
      default:
        return 'SIN DATOS'
    }
  }
  
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold">Nivel de Riesgo</CardTitle>
          <AlertTriangle className="h-6 w-6 text-yellow-500" />
        </div>
        <CardDescription>Alerta de riesgo de inundación</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center gap-6">
          {/* Semáforo */}
          <div className="flex flex-col gap-3">
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center transition-all",
              currentData?.riskLevel === 'danger' ? getRiskColor('danger') : 'bg-gray-200'
            )}>
              {currentData?.riskLevel === 'danger' && (
                <span className="text-white font-bold text-xl">!</span>
              )}
            </div>
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center transition-all",
              currentData?.riskLevel === 'warning' ? getRiskColor('warning') : 'bg-gray-200'
            )}>
              {currentData?.riskLevel === 'warning' && (
                <span className="text-white font-bold text-xl">!</span>
              )}
            </div>
            <div className={cn(
              "w-24 h-24 rounded-full flex items-center justify-center transition-all",
              currentData?.riskLevel === 'safe' ? getRiskColor('safe') : 'bg-gray-200'
            )}>
              {currentData?.riskLevel === 'safe' && (
                <span className="text-white font-bold text-xl">✓</span>
              )}
            </div>
          </div>
          
          {/* Texto del estado */}
          <div className="text-center">
            <div className={cn(
              "text-3xl font-bold",
              currentData?.riskLevel === 'danger' && 'text-red-500',
              currentData?.riskLevel === 'warning' && 'text-yellow-600',
              currentData?.riskLevel === 'safe' && 'text-green-600',
              !currentData?.riskLevel && 'text-gray-400'
            )}>
              {getRiskText(currentData?.riskLevel)}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
