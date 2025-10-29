/*
  Sistema de Control de Inundaciones - Riberalta
  Arduino Uno + Sensor Ultrasónico HC-SR04
  
  Conexiones:
  - VCC del sensor -> 5V del Arduino
  - GND del sensor -> GND del Arduino
  - TRIG del sensor -> Pin 9 del Arduino
  - ECHO del sensor -> Pin 10 del Arduino
*/

// Definir pines del sensor ultrasónico
const int TRIG_PIN = 9;
const int ECHO_PIN = 10;

// Variables para medición
long duration;
float distance;

// Intervalo de lectura (en milisegundos)
const unsigned long READING_INTERVAL = 2000; // 2 segundos
unsigned long lastReadingTime = 0;

void setup() {
  // Inicializar comunicación serial
  Serial.begin(9600);
  
  // Configurar pines del sensor
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  
  // Mensaje de inicio
  Serial.println("Sistema de Control de Inundaciones - Riberalta");
  Serial.println("Iniciando sensor ultrasónico...");
  delay(2000);
  Serial.println("Sistema listo");
}

void loop() {
  // Verificar si es tiempo de realizar una nueva lectura
  unsigned long currentTime = millis();
  
  if (currentTime - lastReadingTime >= READING_INTERVAL) {
    lastReadingTime = currentTime;
    
    // Realizar medición
    distance = measureDistance();
    
    // Validar lectura
    if (distance > 0 && distance < 400) { // HC-SR04 rango válido: 2-400 cm
      // Enviar datos en formato: DISTANCE:valor
      Serial.print("DISTANCE:");
      Serial.println(distance, 2); // 2 decimales
    } else {
      // Lectura fuera de rango
      Serial.println("ERROR:Lectura fuera de rango");
    }
  }
}

// Función para medir distancia con el sensor ultrasónico
float measureDistance() {
  // Limpiar el pin TRIG
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  
  // Enviar pulso de 10 microsegundos
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  
  // Leer el tiempo del pulso ECHO
  duration = pulseIn(ECHO_PIN, HIGH, 30000); // Timeout de 30ms
  
  // Calcular distancia en centímetros
  // Velocidad del sonido: 343 m/s = 0.0343 cm/µs
  // Distancia = (tiempo * velocidad) / 2
  float dist = (duration * 0.0343) / 2;
  
  return dist;
}

/*
  NOTAS DE INSTALACIÓN:
  
  1. Instalar el sensor ultrasónico en una posición fija sobre el río,
     apuntando hacia la superficie del agua.
  
  2. Medir la altura desde el lecho del río hasta el sensor (en cm).
     Esta medida debe configurarse en el servidor (variable sensorHeightAboveRiverbed).
  
  3. Asegurar que el sensor esté protegido de la intemperie pero con
     línea de visión clara hacia el agua.
  
  4. El sensor envía la distancia desde el sensor hasta la superficie del agua.
     A menor distancia, mayor nivel del agua = mayor riesgo de inundación.
  
  5. Ajustar el READING_INTERVAL según necesidades (actual: 2 segundos).
  
  6. Verificar que el puerto serial esté configurado correctamente
     en el panel de administración del sistema web.
*/
