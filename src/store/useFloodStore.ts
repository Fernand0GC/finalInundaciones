import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WaterData {
  distance: number
  timestamp: Date
  depth: number
  riskLevel: 'safe' | 'warning' | 'danger'
}

export interface DailyRecord {
  date: string
  finalDistance: number
  avgDistance: number
  minDistance: number
  maxDistance: number
}

interface FloodState {
  // Estado actual
  currentData: WaterData | null
  previousDayDistance: number | null
  isConnected: boolean
  
  // Configuración del servidor
  serverUrl: string
  
  // Configuración serial
  serialPort: string
  serialBaudRate: number
  
  // Usuario
  isAuthenticated: boolean
  
  // Historial
  dailyRecords: DailyRecord[]
  realtimeHistory: WaterData[]
  
  // Actions
  setCurrentData: (data: WaterData) => void
  setPreviousDayDistance: (distance: number) => void
  setIsConnected: (status: boolean) => void
  setServerUrl: (url: string) => void
  setSerialConfig: (port: string, baudRate: number) => void
  setIsAuthenticated: (status: boolean) => void
  addDailyRecord: (record: DailyRecord) => void
  addRealtimeData: (data: WaterData) => void
}

export const useFloodStore = create<FloodState>()(
  persist(
    (set) => ({
      currentData: null,
      previousDayDistance: null,
      isConnected: false,
      serverUrl: 'http://localhost:3001',
      serialPort: 'COM3',
      serialBaudRate: 9600,
      isAuthenticated: false,
      dailyRecords: [],
      realtimeHistory: [],
      
      setCurrentData: (data) => set({ currentData: data }),
      setPreviousDayDistance: (distance) => set({ previousDayDistance: distance }),
      setIsConnected: (status) => set({ isConnected: status }),
      setServerUrl: (url) => set({ serverUrl: url.replace(/\/$/, '') }), // Remove trailing slash
      setSerialConfig: (port, baudRate) => set({ serialPort: port, serialBaudRate: baudRate }),
      setIsAuthenticated: (status) => set({ isAuthenticated: status }),
      addDailyRecord: (record) => set((state) => ({ 
        dailyRecords: [...state.dailyRecords, record] 
      })),
      addRealtimeData: (data) => set((state) => ({ 
        realtimeHistory: [...state.realtimeHistory.slice(-100), data] // Keep last 100 records
      })),
    }),
    {
      name: 'flood-control-storage',
      partialize: (state) => ({ 
        serverUrl: state.serverUrl,
        serialPort: state.serialPort,
        serialBaudRate: state.serialBaudRate,
      }),
    }
  )
)