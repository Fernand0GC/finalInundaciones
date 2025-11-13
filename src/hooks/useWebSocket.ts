import { useEffect } from 'react'
import { io, Socket } from 'socket.io-client'
import { useFloodStore } from '@/store/useFloodStore'
import type { WaterData, DailyRecord } from '@/store/useFloodStore'

let socket: Socket | null = null

export function useWebSocket() {
  const serverUrl = useFloodStore((state) => state.serverUrl)
  const setCurrentData = useFloodStore((state) => state.setCurrentData)
  const setPreviousDayDistance = useFloodStore((state) => state.setPreviousDayDistance)
  const setIsConnected = useFloodStore((state) => state.setIsConnected)
  const addDailyRecord = useFloodStore((state) => state.addDailyRecord)
  const addRealtimeData = useFloodStore((state) => state.addRealtimeData)
  
  useEffect(() => {
    // Connect to WebSocket server using configured URL
    socket = io(serverUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    })
    
    socket.on('connect', () => {
      console.log('Connected to WebSocket server')
    })
    
    socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server')
    })
    
    socket.on('status', (statusData: { connected: boolean; message?: string; error?: string; port?: string }) => {
      console.log('Serial status update:', statusData)
      setIsConnected(statusData.connected)
      if (statusData.error) {
        console.error('Serial error:', statusData.error)
      }
    })
    
    socket.on('sensorData', (data: WaterData) => {
      console.log('Received sensor data:', data)
      setCurrentData(data)
      addRealtimeData(data)
    })
    
    socket.on('previousDay', (distance: number) => {
      console.log('Received previous day distance:', distance)
      setPreviousDayDistance(distance)
    })
    
    socket.on('dailyRecord', (record: DailyRecord) => {
      console.log('Received daily record:', record)
      addDailyRecord(record)
    })
    
    socket.on('error', (error: Error) => {
      console.error('WebSocket error:', error)
    })
    
    return () => {
      if (socket) {
        socket.disconnect()
        socket = null
      }
    }
  }, [serverUrl, setCurrentData, setPreviousDayDistance, setIsConnected, addDailyRecord, addRealtimeData])
}