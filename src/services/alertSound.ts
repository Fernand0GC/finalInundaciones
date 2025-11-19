// Servicio para reproducir alertas de sonido

let audioInstance: HTMLAudioElement | null = null
let lastAlertTime = 0
const ALERT_COOLDOWN = 30000 // 30 segundos entre alertas

// Precargar el audio al iniciar
export function preloadAlertSound() {
    try {
        audioInstance = new Audio('/beep-04.wav')
        audioInstance.preload = 'auto'
        audioInstance.volume = 0.7 // 70% de volumen
        console.log('🔊 Sonido de alerta precargado')
    } catch (error) {
        console.error('Error al precargar sonido de alerta:', error)
    }
}

// Reproducir alerta de peligro
export function playDangerAlert() {
    const now = Date.now()

    // Evitar spam de alertas (cooldown de 30 segundos)
    if (now - lastAlertTime < ALERT_COOLDOWN) {
        return
    }

    lastAlertTime = now

    if (!audioInstance) {
        preloadAlertSound()
    }

    if (audioInstance) {
        audioInstance.currentTime = 0 // Reiniciar desde el inicio
        audioInstance.play().catch(error => {
            console.error('Error al reproducir alerta:', error)
        })
        console.log('🚨 ¡ALERTA DE PELIGRO! Sonido reproducido')
    }
}

// Reproducir alerta de precaución (más suave)
export function playWarningAlert() {
    const now = Date.now()

    // Cooldown más largo para precaución (60 segundos)
    if (now - lastAlertTime < 60000) {
        return
    }

    lastAlertTime = now

    if (!audioInstance) {
        preloadAlertSound()
    }

    if (audioInstance) {
        audioInstance.currentTime = 0
        audioInstance.volume = 0.4 // Más bajo para precaución
        audioInstance.play().catch(error => {
            console.error('Error al reproducir alerta:', error)
        })
        console.log('⚠️ Alerta de precaución - Sonido reproducido')
    }
}

// Detener alerta
export function stopAlert() {
    if (audioInstance) {
        audioInstance.pause()
        audioInstance.currentTime = 0
    }
}
