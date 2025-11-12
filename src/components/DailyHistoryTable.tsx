import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { supabase } from "@/lib/supabase"

interface DailyRecord {
  date: string
  final_distance: number
  avg_distance: number
  min_distance: number
  max_distance: number
}

export function DailyHistoryTable() {
  const [records, setRecords] = useState<DailyRecord[]>([])
  const [loading, setLoading] = useState(true)

  // Cargar datos de Supabase
  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('daily_records')
        .select('*')
        .order('date', { ascending: false })
        .limit(30)

      if (error) throw error
      setRecords(data || [])
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  // Suscribirse a cambios en tiempo real
  useEffect(() => {
    loadData()

    const channel = supabase
      .channel('daily_records_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'daily_records' },
        () => loadData()
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Historial Diario</CardTitle>
        <CardDescription>
          {loading ? "Cargando..." : "Registro de distancias finales por día"}
        </CardDescription>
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
            {records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  {loading ? "Cargando..." : "No hay datos disponibles"}
                </TableCell>
              </TableRow>
            ) : (
              records.map((record) => (
                <TableRow key={record.date}>
                  <TableCell className="font-medium">
                    {new Date(record.date).toLocaleDateString('es-ES')}
                  </TableCell>
                  <TableCell>{record.final_distance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.avg_distance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.min_distance.toFixed(2)} cm</TableCell>
                  <TableCell>{record.max_distance.toFixed(2)} cm</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
