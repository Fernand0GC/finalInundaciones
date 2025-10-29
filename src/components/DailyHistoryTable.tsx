import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFloodStore } from "@/store/useFloodStore"

export function DailyHistoryTable() {
  const dailyRecords = useFloodStore((state) => state.dailyRecords)
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Historial Diario</CardTitle>
        <CardDescription>Registro de distancias finales por día</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fecha</TableHead>
              <TableHead>Distancia Final</TableHead>
              <TableHead>Promedio</TableHead>
              <TableHead>Mínima</TableHead>
              <TableHead>Máxima</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {dailyRecords.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No hay datos disponibles
                </TableCell>
              </TableRow>
            ) : (
              dailyRecords.slice().reverse().map((record) => (
                <TableRow key={record.date}>
                  <TableCell className="font-medium">
                    {new Date(record.date).toLocaleDateString('es-ES')}
                  </TableCell>
                  <TableCell>{record.finalDistance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.avgDistance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.minDistance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.maxDistance.toFixed(2)} cm</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
