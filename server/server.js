import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { SerialPort } from 'serialport'
import { ReadlineParser } from '@serialport/parser-readline'
import cors from 'cors'

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: "*", // Allow all origins for ngrok and deployed frontend
    methods: ["GET", "POST"],
    credentials: true
  }
})

// Configure CORS to allow all origins (necessary for ngrok and Vercel)
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}))
app.use(express.json())

// Configuration
let serialPortInstance = null
let isSerialConnected = false
let serialConfig = {
  port: 'COM3',
  baudRate: 9600
}

// Store daily data
let dailyData = []
let lastDayDistance = null

// Function to list available COM ports
async function listSerialPorts() {
  try {
    const ports = await SerialPort.list()
    return ports.map(port => ({
      path: port.path,
      manufacturer: port.manufacturer,
      serialNumber: port.serialNumber,
      productId: port.productId,
      vendorId: port.vendorId
    }))
  } catch (error) {
    console.error('Error listing ports:', error)
    return []
  }
}

// Calculate risk level based on distance
function calculateRiskLevel(distance) {
  // Adjust these thresholds based on actual sensor installation
  // Lower distance = higher water level = higher risk
  if (distance < 5) {
    return 'danger'
  } else if (distance < 10) {
    return 'warning'
  } else {
    return 'safe'
  }
}

// Calculate water depth
// Assuming sensor is at a fixed height above the riverbed
// You need to configure this based on your actual installation
function calculateDepth(distance) {
  const sensorHeightAboveRiverbed = 27 // cm (5 meters) - ADJUST THIS
  const waterDepth = (sensorHeightAboveRiverbed - distance) / 100 // convert to meters
  return Math.max(0, waterDepth)
}

// Connect to serial port
function connectSerial() {
  if (serialPortInstance && serialPortInstance.isOpen) {
    console.log('Serial port already open')
    return
  }

  try {
    serialPortInstance = new SerialPort({
      path: serialConfig.port,
      baudRate: serialConfig.baudRate,
    })

    const parser = serialPortInstance.pipe(new ReadlineParser({ delimiter: '\n' }))

    serialPortInstance.on('open', () => {
      console.log(`Serial port ${serialConfig.port} opened successfully`)
      isSerialConnected = true
      io.emit('status', { connected: true, message: 'Serial port connected', port: serialConfig.port })
    })

    parser.on('data', (data) => {
      try {
        // Parse simple number format from Arduino (e.g., "123.45")
        const trimmedData = data.trim()
        const distance = parseFloat(trimmedData)
        
        // Validate that it's a valid number and in reasonable range
        if (!isNaN(distance) && distance > 0 && distance < 500) {
          const timestamp = new Date()
          const depth = calculateDepth(distance)
          const riskLevel = calculateRiskLevel(distance)

          const sensorData = {
            distance,
            timestamp,
            depth,
            riskLevel
          }

          // Store data
          dailyData.push(sensorData)
          console.log(sensorData.timestamp)

          // Keep only last 24 hours of data
          const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
          dailyData = dailyData.filter(d => new Date(d.timestamp) > oneDayAgo)

          // Emit to all connected clients
          io.emit('sensorData', sensorData)

          console.log(`Distance: ${distance.toFixed(2)} cm, Depth: ${depth.toFixed(2)} m, Risk: ${riskLevel}`)
        } else {
          console.log(`Invalid data received: ${trimmedData}`)
        }
      } catch (error) {
        console.error('Error parsing serial data:', error)
      }
    })

    serialPortInstance.on('error', (err) => {
      console.error('Serial port error:', err.message)
      isSerialConnected = false
      io.emit('status', { connected: false, error: err.message })
    })

    serialPortInstance.on('close', () => {
      console.log('Serial port closed')
      isSerialConnected = false
      serialPortInstance = null
      io.emit('status', { connected: false, message: 'Serial port closed' })
    })

  } catch (error) {
    console.error('Error connecting to serial port:', error.message)
    isSerialConnected = false
    io.emit('status', { connected: false, error: error.message })
  }
}

// API Endpoints
// Get available serial ports
app.get('/api/serial/ports', async (req, res) => {
  try {
    const ports = await listSerialPorts()
    res.json({ success: true, ports })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/serial/connect', async (req, res) => {
  const { port, baudRate } = req.body
  
  if (port) serialConfig.port = port
  if (baudRate) serialConfig.baudRate = parseInt(baudRate)
  
  try {
    // Close existing connection
    if (serialPortInstance && serialPortInstance.isOpen) {
      await new Promise((resolve) => {
        serialPortInstance.close(() => {
          isSerialConnected = false
          resolve()
        })
      })
    }
    
    // Connect to new port
    connectSerial()
    
    // Wait a bit to check if connection was successful
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    res.json({ 
      success: isSerialConnected, 
      connected: isSerialConnected,
      config: serialConfig,
      message: isSerialConnected ? 'Conectado exitosamente' : 'Esperando conexión...'
    })
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      connected: false,
      error: error.message 
    })
  }
})

app.post('/api/serial/disconnect', (req, res) => {
  if (serialPortInstance && serialPortInstance.isOpen) {
    serialPortInstance.close()
    res.json({ success: true, message: 'Serial port disconnected' })
  } else {
    res.json({ success: false, message: 'Serial port not open' })
  }
})

app.get('/api/serial/status', (req, res) => {
  res.json({
    connected: isSerialConnected,
    config: serialConfig,
    port: serialConfig.port
  })
})

app.get('/api/data/daily', (req, res) => {
  res.json({ data: dailyData })
})

// WebSocket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)
  
  // Send current status
  socket.emit('status', {
    connected: serialPortInstance && serialPortInstance.isOpen
  })
  
  // Send previous day distance if available
  if (lastDayDistance !== null) {
    socket.emit('previousDay', lastDayDistance)
  }
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

// Save daily data at midnight
function saveDailyRecord() {
  if (dailyData.length > 0) {
    const distances = dailyData.map(d => d.distance)
    const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length
    const minDistance = Math.min(...distances)
    const maxDistance = Math.max(...distances)
    const finalDistance = distances[distances.length - 1]
    
    const record = {
      date: new Date().toISOString().split('T')[0],
      finalDistance,
      avgDistance,
      minDistance,
      maxDistance
    }
    
    lastDayDistance = finalDistance
    
    // Emit to all clients
    io.emit('dailyRecord', record)
    io.emit('previousDay', finalDistance)
    
    console.log('Daily record saved:', record)
    
    // Reset daily data
    dailyData = []
  }
}

// Check for midnight every minute
setInterval(() => {
  const now = new Date()
  if (now.getHours() === 0 && now.getMinutes() === 0) {
    saveDailyRecord()
  }
}, 60000)

// Start server
const PORT = 3001
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`WebSocket server ready`)
  console.log(`Waiting for serial connection configuration...`)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...')
  if (serialPortInstance && serialPortInstance.isOpen) {
    serialPortInstance.close()
  }
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})