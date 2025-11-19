import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useFloodStore } from "@/store/useFloodStore"
import { Settings, LogOut, Wifi, WifiOff, Usb, AlertCircle, Activity, Save } from "lucide-react"
import { connectArduino, disconnectArduino } from "@/services/arduinoSerial"
import { supabase } from "@/lib/supabase"

export function Admin() {
    const navigate = useNavigate()
    const isAuthenticated = useFloodStore((state) => state.isAuthenticated)
    const isArduinoConnected = useFloodStore((state) => state.isArduinoConnected)
    const currentData = useFloodStore((state) => state.currentData)
    const systemConfig = useFloodStore((state) => state.systemConfig)
    const setIsAuthenticated = useFloodStore((state) => state.setIsAuthenticated)
    const setSystemConfig = useFloodStore((state) => state.setSystemConfig)

    const [status, setStatus] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isSavingConfig, setIsSavingConfig] = useState(false)

    // Estados para la configuración
    const [sensorHeight, setSensorHeight] = useState(systemConfig.sensorHeightAboveRiverbed)
    const [dangerThreshold, setDangerThreshold] = useState(systemConfig.dangerThreshold)
    const [warningThreshold, setWarningThreshold] = useState(systemConfig.warningThreshold)
    const [configId, setConfigId] = useState<string | null>(null)

    useEffect(() => {
        if (!isAuthenticated) {
            navigate("/login")
        }
    }, [isAuthenticated, navigate])

    // Cargar configuración de Supabase al montar
    useEffect(() => {
        loadConfigFromSupabase()
    }, [])

    const loadConfigFromSupabase = async () => {
        try {
            const { data, error } = await supabase
                .from('system_config')
                .select('*')
                .single()

            if (error) {
                console.error('Error al cargar configuración:', error)
                return
            }

            if (data) {
                const config = {
                    sensorHeightAboveRiverbed: data.sensor_height_above_riverbed,
                    dangerThreshold: data.danger_threshold,
                    warningThreshold: data.warning_threshold,
                }
                setSystemConfig(config)
                setSensorHeight(data.sensor_height_above_riverbed)
                setDangerThreshold(data.danger_threshold)
                setWarningThreshold(data.warning_threshold)
                setConfigId(data.id) // Guardar el ID UUID
                console.log('✅ Configuración cargada desde Supabase:', config)
            }
        } catch (err) {
            console.error('Error al cargar configuración:', err)
        }
    }

    const handleSaveConfig = async () => {
        setIsSavingConfig(true)
        try {
            if (!configId) {
                throw new Error('No se ha cargado la configuración. Recarga la página.')
            }

            const { error } = await supabase
                .from('system_config')
                .update({
                    sensor_height_above_riverbed: sensorHeight,
                    danger_threshold: dangerThreshold,
                    warning_threshold: warningThreshold,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', configId) // Usar el UUID cargado

            if (error) throw error

            // Actualizar el store local
            setSystemConfig({
                sensorHeightAboveRiverbed: sensorHeight,
                dangerThreshold,
                warningThreshold,
            })

            setStatus('✅ Configuración guardada exitosamente en Supabase')
            setTimeout(() => setStatus(''), 3000)
        } catch (error: any) {
            console.error('Error al guardar configuración:', error)
            setStatus(`❌ Error al guardar: ${error.message}`)
            setTimeout(() => setStatus(''), 5000)
        } finally {
            setIsSavingConfig(false)
        }
    }

    const handleLogout = () => {
        // Desconectar Arduino si está conectado
        if (isArduinoConnected) {
            disconnectArduino()
        }
        setIsAuthenticated(false)
        navigate("/login")
    }

    const handleConnectArduino = async () => {
        setIsLoading(true)
        setStatus('Abriendo diálogo de selección de puerto...')

        try {
            const result = await connectArduino()

            if (result.success) {
                setStatus('✅ Arduino conectado exitosamente! Los datos se están guardando en Supabase.')
            } else {
                setStatus(`❌ ${result.message}`)
            }
        } catch (error: any) {
            console.error('Error al conectar Arduino:', error)
            setStatus(`❌ Error: ${error.message}`)
        } finally {
            setIsLoading(false)
            setTimeout(() => setStatus(''), 10000)
        }
    }

    const handleDisconnectArduino = async () => {
        try {
            await disconnectArduino()
            setStatus('Arduino desconectado')
            setTimeout(() => setStatus(''), 3000)
        } catch (error) {
            console.error('Error al desconectar:', error)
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

                {/* Connection Status */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Estado de Conexión del Arduino</CardTitle>
                                <CardDescription>Estado actual del sensor ultrasónico</CardDescription>
                            </div>
                            {isArduinoConnected ? (
                                <Wifi className="h-8 w-8 text-green-500 animate-pulse" />
                            ) : (
                                <WifiOff className="h-8 w-8 text-red-500" />
                            )}
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className={`p-4 rounded-lg ${isArduinoConnected ? 'bg-green-50 border-2 border-green-200' : 'bg-red-50 border-2 border-red-200'}`}>
                            <p className={`text-lg font-semibold ${isArduinoConnected ? 'text-green-700' : 'text-red-700'}`}>
                                {isArduinoConnected ? '✅ Arduino conectado - Datos guardándose en Supabase' : '❌ Arduino desconectado'}
                            </p>
                            {isArduinoConnected && (
                                <p className="text-sm mt-2 text-gray-600">
                                    Los datos se están guardando automáticamente en tiempo real y cada 5 minutos en el historial.
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Arduino Connection */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Usb className="h-6 w-6 text-blue-600" />
                            Conexión con Arduino
                        </CardTitle>
                        <CardDescription>
                            Conecta el sensor Arduino usando Web Serial API (Chrome, Edge, Opera)
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {status && (
                            <div className={`px-4 py-3 rounded-md ${status.includes('✅')
                                ? 'bg-green-50 border border-green-200 text-green-700'
                                : status.includes('❌')
                                    ? 'bg-red-50 border border-red-200 text-red-700'
                                    : 'bg-blue-50 border border-blue-200 text-blue-700'
                                }`}>
                                {status}
                            </div>
                        )}

                        <div className="flex gap-4">
                            {!isArduinoConnected ? (
                                <Button
                                    onClick={handleConnectArduino}
                                    className="flex-1"
                                    disabled={isLoading}
                                    size="lg"
                                >
                                    {isLoading ? '⏳ Conectando...' : '🔌 Conectar Arduino'}
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleDisconnectArduino}
                                    variant="destructive"
                                    className="flex-1"
                                    size="lg"
                                >
                                    🔌 Desconectar Arduino
                                </Button>
                            )}
                        </div>

                        {/* Web Serial API Info */}
                        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                            <div className="flex gap-2">
                                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                                <div className="text-sm text-blue-800 space-y-2">
                                    <p><strong>💡 Conexión directa desde el navegador</strong></p>
                                    <p>Esta aplicación usa Web Serial API para conectarse directamente al Arduino sin necesidad de un servidor backend.</p>
                                    <ul className="list-disc list-inside ml-2 space-y-1">
                                        <li>Funciona en Chrome, Edge y Opera</li>
                                        <li>No requiere instalación adicional</li>
                                        <li>Los datos se guardan automáticamente en Supabase</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Monitor de Datos en Tiempo Real */}
                {isArduinoConnected && currentData && (
                    <Card className="border-2 border-green-500">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Activity className="h-6 w-6 text-green-600 animate-pulse" />
                                Monitor de Datos en Tiempo Real
                            </CardTitle>
                            <CardDescription>Última lectura recibida del Arduino</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm text-blue-600 font-semibold mb-1">Distancia al Agua</p>
                                    <p className="text-3xl font-bold text-blue-900">{currentData.distance.toFixed(2)} <span className="text-lg">cm</span></p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {new Date(currentData.timestamp).toLocaleTimeString('es-ES')}
                                    </p>
                                </div>
                                <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                                    <p className="text-sm text-cyan-600 font-semibold mb-1">Profundidad del Agua</p>
                                    <p className="text-3xl font-bold text-cyan-900">{currentData.depth.toFixed(2)} <span className="text-lg">cm</span></p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Altura sensor: {systemConfig.sensorHeightAboveRiverbed} cm
                                    </p>
                                </div>
                                <div className={`rounded-lg p-4 border-2 ${currentData.riskLevel === 'danger' ? 'bg-red-50 border-red-500' :
                                    currentData.riskLevel === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                                        'bg-green-50 border-green-500'
                                    }`}>
                                    <p className="text-sm font-semibold mb-1 ${
                                        currentData.riskLevel === 'danger' ? 'text-red-600' :
                                        currentData.riskLevel === 'warning' ? 'text-yellow-600' :
                                        'text-green-600'
                                    }">Nivel de Riesgo</p>
                                    <p className={`text-3xl font-bold ${currentData.riskLevel === 'danger' ? 'text-red-900' :
                                        currentData.riskLevel === 'warning' ? 'text-yellow-900' :
                                            'text-green-900'
                                        }`}>
                                        {currentData.riskLevel === 'danger' ? '⚠️ PELIGRO' :
                                            currentData.riskLevel === 'warning' ? '⚠️ PRECAUCIÓN' :
                                                '✅ SEGURO'}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Actualización automática
                                    </p>
                                </div>
                            </div>
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                                <p className="text-sm text-green-800">
                                    ✅ <strong>Datos guardándose correctamente</strong> - Cada lectura se guarda en Supabase.
                                    Abre la consola del navegador (F12) para ver los logs detallados.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Panel de Configuración del Sistema */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Settings className="h-6 w-6 text-purple-600" />
                            Configuración del Sistema
                        </CardTitle>
                        <CardDescription>
                            Ajusta los parámetros del sensor y umbrales de riesgo (guardado en Supabase)
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="sensorHeight">Altura del Sensor sobre el Lecho del Río (cm)</Label>
                                <Input
                                    id="sensorHeight"
                                    type="number"
                                    value={sensorHeight}
                                    onChange={(e) => setSensorHeight(Number(e.target.value))}
                                    className="mt-1"
                                    placeholder="Ej: 500"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Distancia desde el sensor hasta el fondo del río cuando está seco
                                </p>
                            </div>

                            <div>
                                <Label htmlFor="dangerThreshold">Umbral de Peligro (cm)</Label>
                                <Input
                                    id="dangerThreshold"
                                    type="number"
                                    value={dangerThreshold}
                                    onChange={(e) => setDangerThreshold(Number(e.target.value))}
                                    className="mt-1"
                                    placeholder="Ej: 50"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Si la distancia es menor a este valor, se considera PELIGRO
                                </p>
                            </div>

                            <div>
                                <Label htmlFor="warningThreshold">Umbral de Precaución (cm)</Label>
                                <Input
                                    id="warningThreshold"
                                    type="number"
                                    value={warningThreshold}
                                    onChange={(e) => setWarningThreshold(Number(e.target.value))}
                                    className="mt-1"
                                    placeholder="Ej: 100"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Si la distancia es menor a este valor (pero mayor al de peligro), se considera PRECAUCIÓN
                                </p>
                            </div>
                        </div>

                        <Button
                            onClick={handleSaveConfig}
                            disabled={isSavingConfig}
                            className="w-full flex items-center justify-center gap-2"
                            size="lg"
                        >
                            <Save className="h-5 w-5" />
                            {isSavingConfig ? 'Guardando...' : 'Guardar Configuración en Supabase'}
                        </Button>

                        <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
                            <p className="text-xs text-purple-800">
                                <strong>💡 Nota:</strong> Los cambios se aplicarán inmediatamente después de guardar.
                                El Arduino usará esta configuración para calcular el nivel de riesgo.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Instructions */}
                <Card>
                    <CardHeader>
                        <CardTitle>📋 Instrucciones de Uso</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ol className="space-y-3 list-decimal list-inside text-sm text-gray-700">
                            <li>Conecta el Arduino Uno a tu computadora mediante el cable USB</li>
                            <li>Asegúrate de que el sensor HC-SR04 esté conectado correctamente al Arduino</li>
                            <li>Haz clic en el botón "Conectar Arduino"</li>
                            <li>Selecciona el puerto COM del Arduino en el diálogo que aparece</li>
                            <li>Una vez conectado, los datos comenzarán a:
                                <ul className="list-disc list-inside ml-6 mt-1">
                                    <li>Mostrarse en el Dashboard público en tiempo real</li>
                                    <li>Guardarse en Supabase cada vez que se recibe una lectura</li>
                                    <li>Guardarse en el historial cada 5 minutos</li>
                                </ul>
                            </li>
                            <li>La página pública actualiza los datos cada 2 segundos</li>
                        </ol>

                        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
                            <p className="text-sm text-yellow-800">
                                <strong>⚠️ Nota importante:</strong> Mantén esta página abierta mientras quieras que se guarden los datos.
                                Si cierras la página, la conexión con el Arduino se detendrá.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Hardware Info */}
                <Card>
                    <CardHeader>
                        <CardTitle>🔌 Conexiones del Hardware</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-gray-50 border border-gray-200 rounded-md p-4 font-mono text-sm">
                            <p className="font-bold mb-2">Sensor HC-SR04 → Arduino Uno</p>
                            <div className="space-y-1">
                                <p>VCC  → 5V</p>
                                <p>GND  → GND</p>
                                <p>TRIG → Pin 9</p>
                                <p>ECHO → Pin 10</p>
                            </div>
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
                        📊 Ver Dashboard Público
                    </Button>
                </div>
            </div>
        </div>
    )
}
