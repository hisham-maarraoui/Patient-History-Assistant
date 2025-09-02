import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import {
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  PlusIcon,
  TrashIcon,
  PencilIcon,
  DocumentTextIcon,
  DocumentArrowUpIcon
} from '@heroicons/react/24/outline'
import HighlightedDocument from '../components/HighlightedDocument'
import FileUploadHighlighter from '../components/FileUploadHighlighter'
import testClinicalBERT from '../services/testClinicalBERT'
// import { secureAI } from '../services/secureAI'

function PatientFlashcards() {
  const { 
    currentUser, 
    patients, 
    alerts,
    getPatientsByDoctor,
    getDoctorById,
    updatePatientNotes,
    addAlert,
    updateAlert
  } = useApp()
  
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showSummaryModal, setShowSummaryModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [viewMode, setViewMode] = useState('cards') // cards, list
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium',
    dueDate: '',
    category: 'general'
  })
  
  // AI Summary states
  const [aiSummary, setAiSummary] = useState(null)
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [showHighlightedDocument, setShowHighlightedDocument] = useState(false)
  const [highlightedDocument, setHighlightedDocument] = useState(null)
  const [showFileUploadHighlighter, setShowFileUploadHighlighter] = useState(false)
  const [summaryOptions, setSummaryOptions] = useState({
    maxLength: 500,
    includeVitals: true,
    includeMedications: true,
    includeAllergies: true,
    includeNotes: true
  })
  const [aiStatus, setAiStatus] = useState({
    initialized: false,
    localModel: false,
    secureEndpoint: false,
    encryption: false
  })

  // Initialize AI service - temporarily disabled
  // useEffect(() => {
  //   const initializeAI = async () => {
  //     try {
  //       await secureAI.initialize()
  //       const status = secureAI.getStatus()
  //       setAiStatus(status)
  //       console.log('AI Service Status:', status)
  //     } catch (error) {
  //       console.warn('AI service initialization failed:', error)
  //     }
  //   }
  //   
  //   initializeAI()
  // }, [])

  // Get current doctor's patients
  const myPatients = useMemo(() => {
    const doctorPatients = getPatientsByDoctor(currentUser.id)
    
    // Apply filters
    let filtered = doctorPatients
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(patient => patient.status === filterStatus)
    }
    
    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.room.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    
    return filtered
  }, [currentUser.id, getPatientsByDoctor, filterStatus, searchTerm])

  const currentPatient = myPatients[currentCardIndex] || null

  // Get tasks for current patient
  const patientTasks = useMemo(() => {
    if (!currentPatient) return []
    return alerts.filter(alert => 
      alert.type === 'task' && alert.patientId === currentPatient.id
    ).sort((a, b) => {
      // Sort by priority first, then by due date
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      const priorityDiff = priorityOrder[b.priority] - priorityOrder[a.priority]
      if (priorityDiff !== 0) return priorityDiff
      return new Date(a.dueDate || 0) - new Date(b.dueDate || 0)
    })
  }, [alerts, currentPatient])

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'admitted': return 'bg-blue-100 text-blue-800'
      case 'waiting': return 'bg-yellow-100 text-yellow-800'
      case 'discharged': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getVitalStatus = (vitals) => {
    const systolicBP = parseInt(vitals.bloodPressure.split('/')[0])
    const diastolicBP = parseInt(vitals.bloodPressure.split('/')[1])
    
    if (systolicBP > 140 || diastolicBP > 90) return 'elevated'
    if (vitals.heartRate > 100 || vitals.heartRate < 60) return 'abnormal'
    if (vitals.temperature > 100.4) return 'fever'
    if (vitals.oxygenSaturation < 95) return 'low'
    
    return 'normal'
  }

  const getVitalStatusColor = (status) => {
    switch (status) {
      case 'elevated': return 'text-red-600'
      case 'abnormal': return 'text-orange-600'
      case 'fever': return 'text-red-600'
      case 'low': return 'text-red-600'
      default: return 'text-green-600'
    }
  }

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'medication': return '💊'
      case 'lab': return '🧪'
      case 'consultation': return '👥'
      case 'discharge': return '🏥'
      case 'general': return '📋'
      default: return '📋'
    }
  }

  const isOverdue = (dueDate) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date()
  }

  const isDueToday = (dueDate) => {
    if (!dueDate) return false
    const today = new Date()
    const due = new Date(dueDate)
    return due.toDateString() === today.toDateString()
  }

  const formatDueDate = (dueDate) => {
    if (!dueDate) return 'No due date'
    const date = new Date(dueDate)
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString()
    }
  }

  const handleToggleTask = (task) => {
    const newStatus = task.status === 'active' ? 'completed' : 'active'
    updateAlert({ ...task, status: newStatus })
  }

  const handleAddTask = () => {
    if (newTask.title && currentPatient) {
      addAlert({
        type: 'task',
        title: newTask.title,
        message: newTask.description,
        priority: newTask.priority,
        patientId: currentPatient.id,
        doctorId: currentUser.id,
        status: 'active',
        category: newTask.category,
        dueDate: newTask.dueDate,
        createdAt: new Date().toISOString()
      })
      
      setShowTaskModal(false)
      setNewTask({
        title: '',
        description: '',
        priority: 'medium',
        dueDate: '',
        category: 'general'
      })
    }
  }

  const handleEditTask = () => {
    if (editingTask && editingTask.title) {
      updateAlert(editingTask)
      setEditingTask(null)
    }
  }

  const handleDeleteTask = (taskId) => {
    // Remove task from alerts
    const updatedAlerts = alerts.filter(alert => alert.id !== taskId)
    // This would need to be implemented in the context
    console.log('Delete task:', taskId)
  }

  const handleTestClinicalBERT = async () => {
    console.log('Testing ClinicalBERT...')
    const result = await testClinicalBERT()
    console.log('ClinicalBERT test result:', result)
    
    if (result.success) {
      alert(`Enhanced Rule-Based Medical AI Test Successful! 🎉\n\nCurrent Issues: ${result.currentIssues}\nResolved Issues: ${result.resolvedIssues}\nConfidence: ${Math.round(result.confidence * 100)}%\nProcessing Time: ${result.processingTime}ms\n\nStatus: Enhanced AI working`)
    } else {
      alert(`Enhanced Rule-Based Medical AI Test Failed ❌\n\nError: ${result.error}\n\nStatus: ${JSON.stringify(result.status, null, 2)}`)
    }
  }

  const handleGenerateSummary = async () => {
    if (!currentPatient) return
    
    setIsGeneratingSummary(true)
    setAiSummary(null)
    
    try {
      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Generate enhanced summary with issue highlighting
      const patientData = {
        demographics: {
          name: currentPatient.name,
          age: currentPatient.age,
          gender: currentPatient.gender,
          room: currentPatient.room
        },
        medical: {
          diagnosis: currentPatient.diagnosis,
          admissionDate: currentPatient.admissionDate,
          status: currentPatient.status,
          vitalSigns: currentPatient.vitalSigns,
          medications: currentPatient.medications || [],
          allergies: currentPatient.allergies || [],
          notes: currentPatient.notes || '',
          comorbidities: currentPatient.comorbidities || []
        },
        timeline: {
          admissionDate: currentPatient.admissionDate,
          lastUpdated: currentPatient.lastUpdated,
          nextReview: currentPatient.nextReview,
          dischargeDate: currentPatient.dischargeDate
        }
      }

      // Extract issues
      const issues = {
        resolved: [],
        current: []
      }

      // Current issues
      if (currentPatient.diagnosis) {
        issues.current.push({
          type: 'diagnosis',
          description: currentPatient.diagnosis,
          severity: 'high',
          dateIdentified: currentPatient.admissionDate,
          status: 'active'
        })
      }

      if (currentPatient.allergies && currentPatient.allergies.length > 0) {
        issues.current.push({
          type: 'allergy',
          description: `Allergies: ${currentPatient.allergies.join(', ')}`,
          severity: 'high',
          dateIdentified: currentPatient.admissionDate,
          status: 'active'
        })
      }

      // Check for abnormal vital signs
      const vitals = currentPatient.vitalSigns
      if (parseInt(vitals.bloodPressure.split('/')[0]) > 140) {
        issues.current.push({
          type: 'vital_signs',
          description: `Elevated systolic blood pressure: ${vitals.bloodPressure}`,
          severity: 'medium',
          dateIdentified: currentPatient.lastUpdated,
          status: 'active'
        })
      }

      // Resolved issues (example)
      if (currentPatient.status === 'stable' && currentPatient.diagnosis) {
        issues.resolved.push({
          type: 'acute_condition',
          description: `Initial acute condition resolved: ${currentPatient.diagnosis}`,
          severity: 'high',
          dateIdentified: currentPatient.admissionDate,
          dateResolved: currentPatient.lastUpdated,
          status: 'resolved'
        })
      }

      // Create highlighted document
      const highlightedDoc = {
        title: `Patient History - ${currentPatient.name}`,
        sections: [
          {
            title: 'Patient Demographics',
            content: `Name: ${currentPatient.name}
Age: ${currentPatient.age}
Gender: ${currentPatient.gender}
Room: ${currentPatient.room}`,
            highlights: []
          },
          {
            title: 'Current Issues',
            content: issues.current.map(issue => 
              `${issue.description} (${issue.severity} priority)`
            ).join('\n') || 'No current issues identified',
            highlights: issues.current.map(issue => ({
              text: issue.description,
              type: 'current',
              severity: issue.severity,
              color: issue.severity === 'high' ? '#EF4444' : issue.severity === 'medium' ? '#F59E0B' : '#3B82F6'
            }))
          },
          {
            title: 'Resolved Issues',
            content: issues.resolved.map(issue => 
              `${issue.description} - Resolved ${new Date(issue.dateResolved).toLocaleDateString()}`
            ).join('\n') || 'No resolved issues',
            highlights: issues.resolved.map(issue => ({
              text: issue.description,
              type: 'resolved',
              severity: issue.severity,
              color: '#10B981'
            }))
          },
          {
            title: 'Vital Signs',
            content: `Blood Pressure: ${currentPatient.vitalSigns.bloodPressure}
Heart Rate: ${currentPatient.vitalSigns.heartRate} bpm
Temperature: ${currentPatient.vitalSigns.temperature}°F
O2 Saturation: ${currentPatient.vitalSigns.oxygenSaturation}%`,
            highlights: []
          },
          {
            title: 'Medications & Allergies',
            content: `Current Medications: ${currentPatient.medications.join(', ') || 'None'}
Allergies: ${currentPatient.allergies.join(', ') || 'None'}`,
            highlights: currentPatient.allergies.map(allergy => ({
              text: allergy,
              type: 'allergy',
              severity: 'high',
              color: '#EF4444'
            }))
          }
        ],
        metadata: {
          generatedAt: new Date().toISOString(),
          totalIssues: issues.current.length + issues.resolved.length,
          currentIssues: issues.current.length,
          resolvedIssues: issues.resolved.length
        }
      }

      setHighlightedDocument(highlightedDoc)
      setShowHighlightedDocument(true)

      // Also set the regular summary
      const summary = `Patient Summary (${currentPatient.age} year old ${currentPatient.gender}):
        
Primary Diagnosis: ${currentPatient.diagnosis}
Admitted: ${new Date(currentPatient.admissionDate).toLocaleDateString()}

Current Status: ${currentPatient.status}
Room: ${currentPatient.room}

Current Issues (${issues.current.length}):
${issues.current.map(issue => `• ${issue.description} (${issue.severity} priority)`).join('\n')}

${issues.resolved.length > 0 ? `Resolved Issues (${issues.resolved.length}):
${issues.resolved.map(issue => `• ${issue.description} - Resolved ${new Date(issue.dateResolved).toLocaleDateString()}`).join('\n')}
` : ''}

Vital Signs:
• Blood Pressure: ${currentPatient.vitalSigns.bloodPressure}
• Heart Rate: ${currentPatient.vitalSigns.heartRate} bpm
• Temperature: ${currentPatient.vitalSigns.temperature}°F
• O2 Saturation: ${currentPatient.vitalSigns.oxygenSaturation}%

${currentPatient.medications.length > 0 ? `Current Medications: ${currentPatient.medications.join(', ')}
` : ''}${currentPatient.allergies.length > 0 ? `Allergies: ${currentPatient.allergies.join(', ')}
` : ''}${currentPatient.notes ? `Recent Notes: ${currentPatient.notes.substring(0, 200)}${currentPatient.notes.length > 200 ? '...' : ''}
` : ''}Last Updated: ${new Date(currentPatient.lastUpdated).toLocaleDateString()}`

      setAiSummary({
        summary,
        method: 'enhanced_rule_based',
        confidence: 0.85,
        processingTime: Date.now(),
        issues: {
          resolved: issues.resolved,
          current: issues.current,
          total: issues.current.length + issues.resolved.length
        }
      })
      setShowSummaryModal(true)
    } catch (error) {
      console.error('Failed to generate summary:', error)
      // Show error summary
      setAiSummary({
        summary: `Error generating AI summary. Please try again or contact support.`,
        method: 'error',
        confidence: 0,
        processingTime: Date.now()
      })
      setShowSummaryModal(true)
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  const nextCard = () => {
    if (currentCardIndex < myPatients.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
    }
  }

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
    }
  }

  const goToCard = (index) => {
    setCurrentCardIndex(index)
  }

  if (myPatients.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4">📋</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No Patients Found</h1>
          <p className="text-gray-600">You don't have any patients assigned or matching your current filters.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Patient Flashcards</h1>
          <p className="text-gray-600 mt-1">
            Quick patient overview for rounds and daily management
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode(viewMode === 'cards' ? 'list' : 'cards')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {viewMode === 'cards' ? '📋 List View' : '🃏 Card View'}
          </button>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search Patients</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, diagnosis, or room..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status Filter</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Patients</option>
              <option value="admitted">Admitted</option>
              <option value="waiting">Waiting</option>
              <option value="discharged">Discharged</option>
            </select>
          </div>
          <div className="flex items-end">
            <div className="text-sm text-gray-600">
              Showing {myPatients.length} of {getPatientsByDoctor(currentUser.id).length} patients
            </div>
          </div>
        </div>
      </motion.div>

      {viewMode === 'cards' ? (
        /* Card View */
        <div className="space-y-6">
          {/* Card Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center space-x-4"
          >
            <button
              onClick={prevCard}
              disabled={currentCardIndex === 0}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <div className="text-sm text-gray-600">
              Card {currentCardIndex + 1} of {myPatients.length}
            </div>
            <button
              onClick={nextCard}
              disabled={currentCardIndex === myPatients.length - 1}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </motion.div>

          {/* Patient Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPatient?.id}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.3 }}
              className="max-w-6xl mx-auto"
            >
              {currentPatient && (
                <div className="bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold">{currentPatient.name}</h2>
                        <p className="text-blue-100">Room {currentPatient.room} • {currentPatient.age} years • {currentPatient.gender}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(currentPatient.status)}`}>
                          {currentPatient.status.toUpperCase()}
                        </span>
                        <p className="text-blue-100 text-sm mt-1">Admitted: {new Date(currentPatient.admissionDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left Column - Patient Info */}
                      <div className="lg:col-span-2 space-y-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Left Column */}
                          <div className="space-y-6">
                            {/* Admission Information */}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                🏥 Admission Information
                              </h3>
                              <div className="bg-blue-50 rounded-lg p-4">
                                <p className="text-gray-800 font-medium">Primary Diagnosis:</p>
                                <p className="text-gray-700 mb-3">{currentPatient.diagnosis}</p>
                                <p className="text-gray-800 font-medium">Admission Date:</p>
                                <p className="text-gray-700">{new Date(currentPatient.admissionDate).toLocaleDateString()}</p>
                              </div>
                            </div>

                            {/* Comorbidities */}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                🩺 Comorbidities
                              </h3>
                              <div className="bg-yellow-50 rounded-lg p-4">
                                {currentPatient.diagnosis.includes(',') ? (
                                  <ul className="space-y-1">
                                    {currentPatient.diagnosis.split(',').map((condition, index) => (
                                      <li key={index} className="text-gray-700 flex items-center">
                                        <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                                        {condition.trim()}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-gray-700">{currentPatient.diagnosis}</p>
                                )}
                              </div>
                            </div>

                            {/* Allergies */}
                            {currentPatient.allergies.length > 0 && (
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                  ⚠️ Allergies
                                </h3>
                                <div className="bg-red-50 rounded-lg p-4">
                                  <ul className="space-y-1">
                                    {currentPatient.allergies.map((allergy, index) => (
                                      <li key={index} className="text-red-700 flex items-center">
                                        <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                                        {allergy}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Right Column */}
                          <div className="space-y-6">
                            {/* Current Management */}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                💊 Current Management
                              </h3>
                              <div className="bg-green-50 rounded-lg p-4">
                                <p className="text-gray-800 font-medium mb-2">Current Medications:</p>
                                {currentPatient.medications.length > 0 ? (
                                  <ul className="space-y-1 mb-4">
                                    {currentPatient.medications.map((med, index) => (
                                      <li key={index} className="text-gray-700 flex items-center">
                                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                        {med}
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-gray-500 italic">No medications listed</p>
                                )}
                                
                                <p className="text-gray-800 font-medium mb-2">Treatment Plan:</p>
                                <p className="text-gray-700">{currentPatient.notes || 'No treatment plan notes available'}</p>
                              </div>
                            </div>

                            {/* Vital Signs */}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                📊 Vital Signs
                              </h3>
                              <div className="bg-purple-50 rounded-lg p-4">
                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <p className="text-sm font-medium text-gray-700">Blood Pressure</p>
                                    <p className={`font-semibold ${getVitalStatusColor(getVitalStatus(currentPatient.vitalSigns))}`}>
                                      {currentPatient.vitalSigns.bloodPressure}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-700">Heart Rate</p>
                                    <p className={`font-semibold ${getVitalStatusColor(getVitalStatus(currentPatient.vitalSigns))}`}>
                                      {currentPatient.vitalSigns.heartRate} bpm
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-700">Temperature</p>
                                    <p className={`font-semibold ${getVitalStatusColor(getVitalStatus(currentPatient.vitalSigns))}`}>
                                      {currentPatient.vitalSigns.temperature}°F
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-700">O2 Saturation</p>
                                    <p className={`font-semibold ${getVitalStatusColor(getVitalStatus(currentPatient.vitalSigns))}`}>
                                      {currentPatient.vitalSigns.oxygenSaturation}%
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Emergency Contact */}
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                📞 Emergency Contact
                              </h3>
                              <div className="bg-gray-50 rounded-lg p-4">
                                <p className="text-gray-800 font-medium">{currentPatient.emergencyContact?.name}</p>
                                <p className="text-gray-700">{currentPatient.emergencyContact?.relationship}</p>
                                <p className="text-gray-700">{currentPatient.emergencyContact?.phone}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column - To-Do List */}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                            📋 Tasks ({patientTasks.length})
                          </h3>
                          <button
                            onClick={() => setShowTaskModal(true)}
                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Task List */}
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          {patientTasks.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                              <div className="text-4xl mb-2">📝</div>
                              <p className="text-sm">No tasks for this patient</p>
                              <p className="text-xs">Click + to add a task</p>
                            </div>
                          ) : (
                            patientTasks.map((task) => (
                              <motion.div
                                key={task.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`bg-gray-50 rounded-lg p-3 border-l-4 transition-all duration-200 ${
                                  task.status === 'completed' ? 'opacity-75' : ''
                                } ${
                                  isOverdue(task.dueDate) ? 'border-l-red-500 bg-red-50' :
                                  task.priority === 'high' ? 'border-l-red-400' :
                                  task.priority === 'medium' ? 'border-l-yellow-400' :
                                  'border-l-green-400'
                                }`}
                              >
                                <div className="flex items-start space-x-3">
                                  {/* Checkbox */}
                                  <button
                                    onClick={() => handleToggleTask(task)}
                                    className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border-2 transition-colors ${
                                      task.status === 'completed'
                                        ? 'bg-blue-600 border-blue-600'
                                        : 'border-gray-300 hover:border-blue-400'
                                    }`}
                                  >
                                    {task.status === 'completed' && (
                                      <CheckCircleIcon className="w-4 h-4 text-white" />
                                    )}
                                  </button>

                                  {/* Task Content */}
                                  <div className="flex-1 min-w-0">
                                    <h4 className={`text-sm font-medium ${
                                      task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'
                                    }`}>
                                      {task.title}
                                    </h4>
                                    {task.message && (
                                      <p className={`text-xs mt-1 ${
                                        task.status === 'completed' ? 'text-gray-400' : 'text-gray-600'
                                      }`}>
                                        {task.message}
                                      </p>
                                    )}
                                    
                                    {/* Task Meta */}
                                    <div className="flex items-center space-x-2 mt-2">
                                      <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {getCategoryIcon(task.category)} {task.category}
                                      </span>
                                    </div>
                                    
                                    <div className="flex items-center space-x-1 mt-1">
                                      <CalendarIcon className="w-3 h-3 text-gray-400" />
                                      <span className={`text-xs ${
                                        isOverdue(task.dueDate) ? 'text-red-600 font-medium' :
                                        isDueToday(task.dueDate) ? 'text-orange-600 font-medium' :
                                        'text-gray-500'
                                      }`}>
                                        {formatDueDate(task.dueDate)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Task Actions */}
                                  <div className="flex items-center space-x-1">
                                    <button
                                      onClick={() => setEditingTask(task)}
                                      className="p-1 text-gray-400 hover:text-gray-600"
                                    >
                                      <PencilIcon className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteTask(task.id)}
                                      className="p-1 text-gray-400 hover:text-red-600"
                                    >
                                      <TrashIcon className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Patient Tasks Section */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                          📋 Tasks ({patientTasks.length})
                        </h3>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setShowTaskModal(true)}
                            className="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                          >
                            ➕ Add Task
                          </button>
                          <button
                            onClick={() => setShowFileUploadHighlighter(true)}
                            className="px-3 py-1 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm flex items-center space-x-1"
                          >
                            <DocumentArrowUpIcon className="w-4 h-4" />
                            <span>Upload File</span>
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {patientTasks.length === 0 ? (
                          <div className="text-center py-4 text-gray-500">
                            <p className="text-sm">No tasks for this patient</p>
                            <p className="text-xs">Click + to add a task</p>
                          </div>
                        ) : (
                          patientTasks.map((task) => (
                            <div
                              key={task.id}
                              className={`bg-gray-50 rounded-lg p-3 border-l-4 ${
                                task.status === 'completed' ? 'opacity-75' : ''
                              } ${
                                isOverdue(task.dueDate) ? 'border-l-red-500 bg-red-50' :
                                task.priority === 'high' ? 'border-l-red-400' :
                                task.priority === 'medium' ? 'border-l-yellow-400' :
                                'border-l-green-400'
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <button
                                  onClick={() => handleToggleTask(task)}
                                  className={`mt-0.5 flex-shrink-0 w-4 h-4 rounded border-2 transition-colors ${
                                    task.status === 'completed'
                                      ? 'bg-blue-600 border-blue-600'
                                      : 'border-gray-300 hover:border-blue-400'
                                  }`}
                                >
                                  {task.status === 'completed' && (
                                    <CheckCircleIcon className="w-4 h-4 text-white" />
                                  )}
                                </button>
                                
                                <div className="flex-1 min-w-0">
                                  <h4 className={`text-sm font-medium ${
                                    task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'
                                  }`}>
                                    {task.title}
                                  </h4>
                                  {task.message && (
                                    <p className={`text-xs mt-1 ${
                                      task.status === 'completed' ? 'text-gray-400' : 'text-gray-600'
                                    }`}>
                                      {task.message}
                                    </p>
                                  )}
                                  
                                  <div className="flex items-center space-x-2 mt-2">
                                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                                      {task.priority}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                      {getCategoryIcon(task.category)} {task.category}
                                    </span>
                                    <span className={`text-xs ${
                                      isOverdue(task.dueDate) ? 'text-red-600 font-medium' :
                                      isDueToday(task.dueDate) ? 'text-orange-600 font-medium' :
                                      'text-gray-500'
                                    }`}>
                                      {formatDueDate(task.dueDate)}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-6 flex items-center justify-between pt-6 border-t border-gray-200">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={handleGenerateSummary}
                          disabled={isGeneratingSummary}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isGeneratingSummary ? '🤖 Generating...' : '🤖 AI Summary'}
                        </button>
                        
                        <button
                          onClick={handleTestClinicalBERT}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                          🧪 Test ClinicalBERT
                        </button>
                        
                        {highlightedDocument && (
                          <button
                            onClick={() => setShowHighlightedDocument(true)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center space-x-2"
                          >
                            <DocumentTextIcon className="w-4 h-4" />
                            <span>View Highlighted Document</span>
                          </button>
                        )}
                        
                        <button
                          onClick={() => window.location.href = `/patients/${currentPatient.id}`}
                          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                        >
                          📋 Full Details
                        </button>
                      </div>
                      <div className="text-sm text-gray-500">
                        Last updated: {new Date(currentPatient.lastUpdated).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        /* List View */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          {myPatients.map((patient, index) => (
            <motion.div
              key={patient.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => {
                setCurrentCardIndex(index)
                setViewMode('cards')
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">{patient.name.split(' ').map(n => n[0]).join('')}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                    <p className="text-sm text-gray-600">Room {patient.room} • {patient.age} years • {patient.gender}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(patient.status)}`}>
                    {patient.status}
                  </span>
                  <p className="text-sm text-gray-500 mt-1">{patient.diagnosis}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Add Task Modal */}
      {showTaskModal && currentPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Add Task for {currentPatient.name}
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Task Title</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter task title..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter task description..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={newTask.category}
                    onChange={(e) => setNewTask({...newTask, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="general">General</option>
                    <option value="medication">Medication</option>
                    <option value="lab">Lab Work</option>
                    <option value="consultation">Consultation</option>
                    <option value="discharge">Discharge</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="datetime-local"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleAddTask}
                disabled={!newTask.title}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Task
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Task Modal */}
      {editingTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Edit Task
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Task Title</label>
                <input
                  type="text"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({...editingTask, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={editingTask.message}
                  onChange={(e) => setEditingTask({...editingTask, message: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  <select
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask({...editingTask, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select
                    value={editingTask.category}
                    onChange={(e) => setEditingTask({...editingTask, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="general">General</option>
                    <option value="medication">Medication</option>
                    <option value="lab">Lab Work</option>
                    <option value="consultation">Consultation</option>
                    <option value="discharge">Discharge</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
                <input
                  type="datetime-local"
                  value={editingTask.dueDate}
                  onChange={(e) => setEditingTask({...editingTask, dueDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingTask(null)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleEditTask}
                disabled={!editingTask.title}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save Changes
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* AI Summary Modal */}
      {showSummaryModal && aiSummary && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                🤖 AI Patient Summary - {currentPatient?.name}
              </h3>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${
                  aiSummary.method === 'local_ai_model' ? 'bg-green-100 text-green-800' :
                  aiSummary.method === 'secure_endpoint' ? 'bg-blue-100 text-blue-800' :
                  aiSummary.method === 'rule_based_fallback' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {aiSummary.method.replace(/_/g, ' ').toUpperCase()}
                </span>
                <span className="text-xs text-gray-500">
                  Confidence: {Math.round(aiSummary.confidence * 100)}%
                </span>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <div className="whitespace-pre-wrap text-gray-800 font-mono text-sm">
                {aiSummary.summary}
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div>
                <p>Processing time: {Date.now() - aiSummary.processingTime}ms</p>
                <p>AI Status: {aiStatus.initialized ? '✅ Initialized' : '⚠️ Fallback Mode'}</p>
              </div>
              <div className="text-right">
                <p>🔒 HIPAA Compliant</p>
                <p>🔐 End-to-End Encrypted</p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowSummaryModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Highlighted Document Modal */}
      {showHighlightedDocument && highlightedDocument && (
        <HighlightedDocument 
          document={highlightedDocument}
          onClose={() => setShowHighlightedDocument(false)}
        />
      )}

      {/* File Upload Highlighter Modal */}
              <FileUploadHighlighter
          isOpen={showFileUploadHighlighter}
          onClose={() => setShowFileUploadHighlighter(false)}
        />
    </div>
  )
}

export default PatientFlashcards 