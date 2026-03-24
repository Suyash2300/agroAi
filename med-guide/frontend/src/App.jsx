import React, { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { Dashboard } from './pages/Dashboard'
import { Consultations } from './pages/Consultations'
import { KnowledgeHub } from './pages/KnowledgeHub'
import { MedicalHistory } from './pages/MedicalHistory'
import { Auth } from './pages/Auth'
import { useLocation } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'

function ProtectedRoute({ children }) {
  const isAuthenticated = localStorage.getItem('token') === 'fake-admin-token'
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

function AdminLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1024)
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen)

  return (
    <ProtectedRoute>
      <div className="flex flex-col min-h-screen bg-surface-base antialiased font-sans relative overflow-hidden">
        <Header onMenuToggle={toggleSidebar} />
        <div className="flex flex-1 pt-[65px]">
          {isSidebarOpen && (
            <div onClick={toggleSidebar} className="fixed inset-0 bg-brand-primary/40 backdrop-blur-sm z-40 lg:hidden transition-all duration-300" />
          )}
          <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
          <main className={`flex-1 overflow-y-auto w-full transition-all duration-300 ${isSidebarOpen ? 'lg:pl-64' : 'lg:pl-20'}`}>
            <Routes>
              <Route path="/" element={<Dashboard onNavigate={() => {}} />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Auth />} />
      <Route path="/admin/*" element={<AdminLayout />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  )
}

export default App
