# 🚀 Guía Rápida de Instalación

## ⚡ Setup en 5 Pasos

### 1️⃣ Configurar Supabase (5 minutos)

```bash
# Ve a https://supabase.com y crea una cuenta gratis
# Crea un nuevo proyecto
# Ve a SQL Editor y ejecuta:
```

Abre `supabase-schema.sql` y copia todo el contenido en el SQL Editor de Supabase, luego ejecuta.

### 2️⃣ Obtener Credenciales

En tu proyecto de Supabase:
- Ve a **Settings** → **API**
- Copia:
  - `Project URL` 
  - `anon/public key`

### 3️⃣ Instalar Proyecto

```bash
# En la terminal del proyecto
npm install

# Crear archivo .env
# En Windows PowerShell:
Copy-Item .env.example .env

# En Windows CMD:
copy .env.example .env
```

### 4️⃣ Configurar .env

Abre `.env` y pega tus credenciales:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 5️⃣ Iniciar Aplicación

```bash
npm run dev
```

Abre tu navegador en `http://localhost:5173`

---

## 🎯 Uso Básico

### Para Administradores:

1. Ve a `http://localhost:5173/login`
2. Login: `admin` / `admin123`
3. Click en **"Conectar Arduino"**
4. Selecciona el puerto COM del Arduino
5. ¡Listo! Los datos se guardan automáticamente

### Para Usuarios Públicos:

1. Ve a `http://localhost:5173`
2. Los datos se actualizan cada 2 segundos automáticamente
3. No requiere login

---

## 🔌 Conectar el Arduino

### Hardware:

```
HC-SR04 → Arduino Uno
VCC  → 5V
GND  → GND
TRIG → Pin 9
ECHO → Pin 10
```

### Software:

El Arduino debe estar ejecutando un código que:
- Lee el sensor HC-SR04
- Envía la distancia por Serial (9600 baud)
- Formato: un número por línea (ej: "123.45")

---

## ❓ Problemas Comunes

### "No puedo conectar el Arduino"
- ✅ Usa Chrome, Edge u Opera (no Safari/Firefox)
- ✅ Verifica que el Arduino esté conectado por USB
- ✅ Cierra Arduino IDE si está abierto

### "No veo datos en el Dashboard"
- ✅ Verifica que el Admin haya conectado el Arduino
- ✅ Revisa las credenciales en `.env`
- ✅ Abre la consola del navegador (F12) para ver errores

### "Error de Supabase"
- ✅ Verifica que ejecutaste el script SQL completo
- ✅ Comprueba que las URLs en `.env` sean correctas
- ✅ Asegúrate de tener conexión a Internet

---

## 📱 Compatibilidad

| Función | Chrome | Edge | Firefox | Safari |
|---------|--------|------|---------|--------|
| Dashboard Público | ✅ | ✅ | ✅ | ✅ |
| Panel Admin | ✅ | ✅ | ❌ | ❌ |

*El Panel Admin requiere Web Serial API (solo Chrome/Edge/Opera)*

---

## 📚 Documentación Completa

Para más detalles, consulta `README-NUEVO.md`

---

**¿Todo funciona?** ¡Genial! 🎉 Ahora tienes un sistema de monitoreo de inundaciones en tiempo real.
