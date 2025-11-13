import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useFloodStore } from "@/store/useFloodStore"
import { Settings, LogOut, Wifi, WifiOff } from "lucide-react"

export function Admin() {
  const navigate = useNavigate()
  const isAuthenticated = useFloodStore((state) => state.isAuthenticated)
  const isConnected = useFloodStore((state) => state.isConnected)
  const serverUrl = useFloodStore((state) => state.serverUrl)
  const serialPort = useFloodStore((state) => state.serialPort)
  const serialBaudRate = useFloodStore((state) => state.serialBaudRate)
  const setServerUrl = useFloodStore((state) => state.setServerUrl)
  const setSerialConfig = useFloodStore((state) => state.setSerialConfig)
  const setIsAuthenticated = useFloodStore((state) => state.setIsAuthenticated)
  
  const [newServerUrl, setNewServerUrl] = useState(serverUrl)
  const [port, setPort] = useState(serialPort)
  const [baudRate, setBaudRate] = useState(serialBaudRate.toString())
  const [status, setStatus] = useState("")
  const [serverUrlStatus, setServerUrlStatus] = useState("")
  const [availablePorts, setAvailablePorts] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState("")
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login")
    } else {
      // Load available ports when component mounts
      loadAvailablePorts()
      // Check current connection status
      checkConnectionStatus()
    }
  }, [isAuthenticated, navigate])
  
  const loadAvailablePorts = async () => {
    try {
      const response = await fetch(`${serverUrl}/api/serial/ports`)
      const data = await response.json()
      if (data.success) {
        setAvailablePorts(data.ports)
        console.log('Puertos disponibles:', data.ports)
      }
    } catch (error) {
      console.error('Error al obtener puertos:', error)
      setStatus('Error al obtener puertos disponibles')
    }
  }
  
  const checkConnectionStatus = async () => {
    try {
      const response = await fetch(`${serverUrl}/api/serial/status`)
      const data = await response.json()
      if (data.connected) {
        setConnectionStatus(`Conectado a ${data.port}`)
      } else {
        setConnectionStatus('Desconectado')
      }
    } catch (error) {
      console.error('Error al verificar estado:', error)
    }
  }
  
  const handleLogout = () => {
    setIsAuthenticated(false)
    navigate("/login")
  }
  

  const handleConnect = async () => {
    if (!port) {
      setStatus('Por favor selecciona un puerto COM')
      return
    }
    
    setIsLoading(true)
    setStatus('Conectando al puerto serial...')
    setConnectionStatus('Conectando...')
    
    try {
      const response = await fetch(`${serverUrl}/api/serial/connect`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          port,
          baudRate: parseInt(baudRate)
        })
      })
      
      const data = await response.json()
      
      if (data.success && data.connected) {
        setStatus('✓ Conectado exitosamente al Arduino!')
        setConnectionStatus(`Conectado a ${port}`)
        setSerialConfig(port, parseInt(baudRate))
      } else {
        setStatus('⚠ Conexión iniciada. Verifica que el Arduino esté conectado.')
        setConnectionStatus('Conectando...')
        // Verificar de nuevo en 2 segundos
        setTimeout(checkConnectionStatus, 2000)
      }
    } catch (error) {
      console.error('Error al conectar:', error)
      setStatus('✗ Error al conectar con el puerto serial')
      setConnectionStatus('Error')
    } finally {
      setIsLoading(false)
      setTimeout(() => setStatus(''), 5000)
    }
  }
  
  const handleRefreshPorts = () => {
    loadAvailablePorts()
    setStatus('Puertos actualizados')
    setTimeout(() => setStatus(''), 2000)
  }
  
  const handleSaveServerUrl = () => {
    if (!newServerUrl) {
      setServerUrlStatus('Por favor ingresa una URL válida')
      return
    }
    
    // Validate URL format
    try {
      new URL(newServerUrl)
      setServerUrl(newServerUrl)
      setServerUrlStatus('✓ URL del servidor guardada. Recargando conexión...')
      
      // Reload the page to reconnect with new URL
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      setServerUrlStatus('✗ URL inválida. Usa formato: http://ejemplo.com:3001')
      setTimeout(() => setServerUrlStatus(''), 5000)
    }
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Settings className="h-10 w-10 text-blue-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Panel de Administración
                </h1>
                <p className="text-gray-600 mt-1">Configuración del sistema de monitoreo</p>
              </div>
            </div>
            <Button onClick={handleLogout} variant="outline" className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
        
        {/* Server URL Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>🌐 Configuración del Servidor Backend</CardTitle>
            <CardDescription>
              Configura la URL del servidor donde está corriendo el backend con Arduino
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="serverUrl">URL del Servidor Backend</Label>
              <div className="flex gap-2">
                <Input
                  id="serverUrl"
                  type="text"
                  placeholder="http://localhost:3001 o https://tu-app.ngrok-free.app"
                  value={newServerUrl}
                  onChange={(e) => setNewServerUrl(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleSaveServerUrl}>
                  Guardar
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                URL actual: <strong>{serverUrl}</strong>
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mt-2">
                <p className="text-sm text-yellow-800">
                  <strong>💡 Para usar ngrok:</strong> Copia la URL de ngrok (ej: https://abc123.ngrok-free.app) y pégala aquí.
                  La página se recargará automáticamente al guardar.
                </p>
              </div>
            </div>
            
            {serverUrlStatus && (
              <div className={`px-4 py-3 rounded-md ${
                serverUrlStatus.startsWith('✓') 
                  ? 'bg-green-50 border border-green-200 text-green-700' 
                  : 'bg-red-50 border border-red-200 text-red-700'
              }`}>
                {serverUrlStatus}
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Connection Status */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Estado de Conexión</CardTitle>
                <CardDescription>Estado actual del sensor Arduino</CardDescription>
              </div>
              {isConnected ? (
                <Wifi className="h-8 w-8 text-green-500" />
              ) : (
                <WifiOff className="h-8 w-8 text-red-500" />
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-lg ${isConnected ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
              <p className={`text-lg font-semibold ${isConnected ? 'text-green-700' : 'text-red-700'}`}>
                {isConnected ? '✓ Sensor conectado y recibiendo datos' : '✗ Sensor desconectado'}
              </p>
              {connectionStatus && (
                <p className="text-sm mt-2 text-gray-600">
                  {connectionStatus}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Serial Configuration */}
        <Card>
          <CardHeader>
            <CardTitle>Configuración del Puerto Serial</CardTitle>
            <CardDescription>
              Configure la conexión con el Arduino Uno y el sensor ultrasónico
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="port">Puerto COM</Label>
                  <Button 
                    onClick={handleRefreshPorts} 
                    variant="ghost" 
                    size="sm"
                    className="h-6 text-xs"
                  >
                    🔄 Actualizar
                  </Button>
                </div>
                {availablePorts.length > 0 ? (
                  <select
                    id="port"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <option value="">Selecciona un puerto</option>
                    {availablePorts.map((p) => (
                      <option key={p.path} value={p.path}>
                        {p.path} {p.manufacturer ? `- ${p.manufacturer}` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <Input
                    id="port"
                    type="text"
                    placeholder="COM3"
                    value={port}
                    onChange={(e) => setPort(e.target.value)}
                  />
                )}
                <p className="text-xs text-muted-foreground">
                  {availablePorts.length > 0 
                    ? `${availablePorts.length} puerto(s) detectado(s)` 
                    : 'No se detectaron puertos. Ingresa manualmente o actualiza.'}
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="baudrate">Baud Rate</Label>
                <Input
                  id="baudrate"
                  type="number"
                  placeholder="9600"
                  value={baudRate}
                  onChange={(e) => setBaudRate(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Velocidad de comunicación (típicamente 9600)
                </p>
              </div>
            </div>
            
            {status && (
              <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md">
                {status}
              </div>
            )}
            
            <div className="flex gap-4">
              <Button 
                onClick={handleConnect} 
                className="flex-1"
                disabled={isLoading || !port}
              >
                {isLoading ? '⏳ Conectando...' : isConnected ? '✓ Reconectar' : '🔌 Conectar al Arduino'}
              </Button>
            </div>
          </CardContent>
        </Card>
        
        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Instrucciones de Configuración</CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-3 list-decimal list-inside text-sm text-gray-700">
              <li>Conecte el Arduino Uno a la computadora mediante el cable USB</li>
              <li>Verifique el puerto COM asignado en el Administrador de Dispositivos de Windows</li>
              <li>Ingrese el puerto COM correcto en el campo correspondiente (ej: COM3)</li>
              <li>Verifique que el Baud Rate coincida con la configuración del Arduino (típicamente 9600)</li>
              <li>Haga clic en "Guardar Configuración" y luego en "Conectar al Puerto Serial"</li>
              <li>Una vez conectado, los datos comenzarán a mostrarse en el dashboard público</li>
            </ol>
            
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800 font-medium">
                <strong>Nota:</strong> Para que la conexión serial funcione, debe iniciar el servidor backend
                que se encarga de la comunicación con el Arduino.
              </p>
            </div>
          </CardContent>
        </Card>
        
        {/* Quick Access */}
        <div className="flex justify-center">
          <Button
            onClick={() => navigate("/")}
            variant="outline"
            size="lg"
            className="w-full md:w-auto"
          >
            Ver Dashboard Público
          </Button>
        </div>
      </div>
    </div>
  )
}