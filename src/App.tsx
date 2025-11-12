import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Dashboard } from './pages/Dashboard'
import { Login } from './pages/Login'
import { Admin } from './pages/Admin'
import { useWebSocket } from './hooks/useWebSocket'
import { useEffect } from 'react'
import { startAutoSave, stopAutoSave } from './services/autoSave'

function App() {
    useEffect(() => {
    // Iniciar guardado automático al montar la app
    startAutoSave()

    // Detener al desmontar
    return () => stopAutoSave()
  }, [])
  useWebSocket()
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  )
}

export default App