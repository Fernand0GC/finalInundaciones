import { create } from 'zustand'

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
  setSerialConfig: (port: string, baudRate: number) => void
  setIsAuthenticated: (status: boolean) => void
  addDailyRecord: (record: DailyRecord) => void
  addRealtimeData: (data: WaterData) => void
}

export const useFloodStore = create<FloodState>((set) => ({
  currentData: null,
  previousDayDistance: null,
  isConnected: false,
  serialPort: 'COM3',
  serialBaudRate: 9600,
  isAuthenticated: false,
  dailyRecords: [],
  realtimeHistory: [],
  
  setCurrentData: (data) => set({ currentData: data }),
  setPreviousDayDistance: (distance) => set({ previousDayDistance: distance }),
  setIsConnected: (status) => set({ isConnected: status }),
  setSerialConfig: (port, baudRate) => set({ serialPort: port, serialBaudRate: baudRate }),
  setIsAuthenticated: (status) => set({ isAuthenticated: status }),
  addDailyRecord: (record) => set((state) => ({ 
    dailyRecords: [...state.dailyRecords, record] 
  })),
  addRealtimeData: (data) => set((state) => ({ 
    realtimeHistory: [...state.realtimeHistory.slice(-100), data] // Keep last 100 records
  })),
}))
