import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Header from './components/Header'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import PatientManagement from './pages/PatientManagement'
import PatientFlashcards from './pages/PatientFlashcards'
import RoomManagement from './pages/RoomManagement'
import ShiftManagement from './pages/ShiftManagement'
import DoctorDirectory from './pages/DoctorDirectory'
import CareCoordination from './pages/CareCoordination'
import TaskManagement from './pages/TaskManagement'
import TestPage from './pages/TestPage'
import { AppProvider } from './context/AppContext'

function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex pt-16">
          <Sidebar />
          <main className="flex-1 p-6 md:ml-64">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/test" element={<TestPage />} />
                <Route path="/patients" element={<PatientManagement />} />
                <Route path="/flashcards" element={<PatientFlashcards />} />
                <Route path="/tasks" element={<TaskManagement />} />
                <Route path="/rooms" element={<RoomManagement />} />
                <Route path="/shifts" element={<ShiftManagement />} />
                <Route path="/doctors" element={<DoctorDirectory />} />
                <Route path="/care-coordination" element={<CareCoordination />} />
              </Routes>
            </motion.div>
          </main>
        </div>
      </div>
    </AppProvider>
  )
}

export default App 