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

export interface HistoricalRecord {
  id: string
  distance: number
  depth: number
  riskLevel: 'safe' | 'warning' | 'danger'
  timestamp: string
}

export interface SystemConfig {
  sensorHeightAboveRiverbed: number
  dangerThreshold: number
  warningThreshold: number
}

interface FloodState {
  // Estado actual
  currentData: WaterData | null
  previousDayDistance: number | null
  isArduinoConnected: boolean

  // Configuración del sistema
  systemConfig: SystemConfig

  // Usuario
  isAuthenticated: boolean

  // Historial
  dailyRecords: DailyRecord[]
  historicalRecords: HistoricalRecord[]

  // Actions
  setCurrentData: (data: WaterData) => void
  setPreviousDayDistance: (distance: number) => void
  setIsArduinoConnected: (status: boolean) => void
  setSystemConfig: (config: SystemConfig) => void
  setIsAuthenticated: (status: boolean) => void
  setDailyRecords: (records: DailyRecord[]) => void
  setHistoricalRecords: (records: HistoricalRecord[]) => void
  addHistoricalRecord: (record: HistoricalRecord) => void
}

export const useFloodStore = create<FloodState>()(
  persist(
    (set) => ({
      currentData: null,
      previousDayDistance: null,
      isArduinoConnected: false,
      systemConfig: {
        sensorHeightAboveRiverbed: 500,
        dangerThreshold: 50,
        warningThreshold: 100,
      },
      isAuthenticated: false,
      dailyRecords: [],
      historicalRecords: [],

      setCurrentData: (data) => set({ currentData: data }),
      setPreviousDayDistance: (distance) => set({ previousDayDistance: distance }),
      setIsArduinoConnected: (status) => set({ isArduinoConnected: status }),
      setSystemConfig: (config) => set({ systemConfig: config }),
      setIsAuthenticated: (status) => set({ isAuthenticated: status }),
      setDailyRecords: (records) => set({ dailyRecords: records }),
      setHistoricalRecords: (records) => set({ historicalRecords: records }),
      addHistoricalRecord: (record) => set((state) => ({
        historicalRecords: [...state.historicalRecords, record]
      })),
    }),
    {
      name: 'flood-control-storage',
      partialize: (state) => ({
        systemConfig: state.systemConfig,
      }),
    }
  )
)