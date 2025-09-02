import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function PatientManagement() {
  const { patients, doctors, currentUser } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedDoctor, setSelectedDoctor] = useState('all')
  const [aiFilter, setAiFilter] = useState('all') // all, high-risk, needs-attention, stable

  const myPatients = patients.filter(patient => 
    patient.assignedDoctors.includes(currentUser.id)
  )

  // AI-powered patient risk assessment
  const assessPatientRisk = (patient) => {
    const riskFactors = []
    let riskScore = 0

    // Age-based risk
    if (patient.age > 65) {
      riskFactors.push('Elderly patient')
      riskScore += 2
    }

    // Vital signs analysis
    const vitals = patient.vitalSigns
    if (vitals.bloodPressure.split('/')[0] > 140) {
      riskFactors.push('Elevated blood pressure')
      riskScore += 1
    }
    if (vitals.heartRate > 100) {
      riskFactors.push('Elevated heart rate')
      riskScore += 1
    }
    if (vitals.oxygenSaturation < 95) {
      riskFactors.push('Low oxygen saturation')
      riskScore += 2
    }

    // Diagnosis-based risk
    if (patient.diagnosis.includes('Diabetes')) {
      riskFactors.push('Diabetes management required')
      riskScore += 1
    }
    if (patient.diagnosis.includes('Pneumonia')) {
      riskFactors.push('Respiratory condition')
      riskScore += 2
    }

    return {
      score: riskScore,
      factors: riskFactors,
      level: riskScore >= 4 ? 'High' : riskScore >= 2 ? 'Medium' : 'Low'
    }
  }

  // AI-powered care recommendations
  const generateCareRecommendations = (patient) => {
    const recommendations = []
    const vitals = patient.vitalSigns

    if (vitals.bloodPressure.split('/')[0] > 140) {
      recommendations.push({
        type: 'monitoring',
        priority: 'high',
        message: 'Monitor blood pressure closely - consider medication adjustment',
        action: 'Review BP medication'
      })
    }

    if (vitals.heartRate > 100) {
      recommendations.push({
        type: 'assessment',
        priority: 'medium',
        message: 'Elevated heart rate - assess for underlying causes',
        action: 'Cardiac assessment'
      })
    }

    if (vitals.oxygenSaturation < 95) {
      recommendations.push({
        type: 'intervention',
        priority: 'high',
        message: 'Low oxygen saturation - consider supplemental oxygen',
        action: 'Oxygen therapy'
      })
    }

    if (patient.diagnosis.includes('Diabetes')) {
      recommendations.push({
        type: 'management',
        priority: 'medium',
        message: 'Ensure blood sugar monitoring and medication compliance',
        action: 'Diabetes education'
      })
    }

    return recommendations
  }

  // AI-powered patient prioritization
  const prioritizePatients = (patientList) => {
    return patientList.map(patient => {
      const risk = assessPatientRisk(patient)
      const recommendations = generateCareRecommendations(patient)
      const highPriorityRecs = recommendations.filter(r => r.priority === 'high')
      
      let priorityScore = risk.score
      priorityScore += highPriorityRecs.length * 2
      
      // Time-based priority (longer admission = higher priority)
      const admissionDays = Math.floor((new Date() - new Date(patient.admissionDate)) / (1000 * 60 * 60 * 24))
      priorityScore += Math.min(admissionDays * 0.5, 3)

      return {
        ...patient,
        risk,
        recommendations,
        priorityScore,
        priority: priorityScore >= 6 ? 'Critical' : priorityScore >= 4 ? 'High' : priorityScore >= 2 ? 'Medium' : 'Low'
      }
    }).sort((a, b) => b.priorityScore - a.priorityScore)
  }

  const prioritizedPatients = prioritizePatients(myPatients)

  const filteredPatients = useMemo(() => {
    let filtered = prioritizedPatients

    // Apply AI filter
    if (aiFilter === 'high-risk') {
      filtered = filtered.filter(p => p.risk.level === 'High')
    } else if (aiFilter === 'needs-attention') {
      filtered = filtered.filter(p => p.recommendations.some(r => r.priority === 'high'))
    } else if (aiFilter === 'stable') {
      filtered = filtered.filter(p => p.risk.level === 'Low' && p.recommendations.length === 0)
    }

    // Apply other filters
    if (searchTerm) {
      filtered = filtered.filter(patient => 
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.room.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(patient => patient.status === selectedStatus)
    }

    return filtered
  }, [prioritizedPatients, searchTerm, selectedStatus, selectedDoctor, aiFilter])

  const getStatusColor = (status) => {
    switch (status) {
      case 'admitted':
        return 'bg-blue-100 text-blue-800'
      case 'discharged':
        return 'bg-green-100 text-green-800'
      case 'waiting':
        return 'bg-yellow-100 text-yellow-800'
      case 'transferred':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'Low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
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
          <h1 className="text-2xl font-bold text-gray-900">Patient Management</h1>
          <p className="text-gray-600 mt-1">
            AI-Powered patient care with intelligent prioritization and recommendations
          </p>
        </div>
      </motion.div>

      {/* AI Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Total Patients</h3>
          <p className="text-2xl font-bold text-gray-900">{myPatients.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">High Risk</h3>
          <p className="text-2xl font-bold text-red-600">
            {myPatients.filter(p => assessPatientRisk(p).level === 'High').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Needs Attention</h3>
          <p className="text-2xl font-bold text-orange-600">
            {myPatients.filter(p => generateCareRecommendations(p).some(r => r.priority === 'high')).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Stable</h3>
          <p className="text-2xl font-bold text-green-600">
            {myPatients.filter(p => assessPatientRisk(p).level === 'Low' && generateCareRecommendations(p).length === 0).length}
          </p>
        </div>
      </motion.div>

      {/* AI Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-lg p-4"
      >
        <div className="flex items-center mb-4">
          <span className="text-xl mr-2">🤖</span>
          <h2 className="text-lg font-semibold text-gray-900">AI-Powered Filters</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
            <input
              type="text"
              placeholder="Search patients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Status</option>
              <option value="admitted">Admitted</option>
              <option value="discharged">Discharged</option>
              <option value="waiting">Waiting</option>
              <option value="transferred">Transferred</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">AI Priority</label>
            <select
              value={aiFilter}
              onChange={(e) => setAiFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Patients</option>
              <option value="high-risk">High Risk</option>
              <option value="needs-attention">Needs Attention</option>
              <option value="stable">Stable</option>
            </select>
          </div>
          <div className="flex items-end">
            <div className="text-right w-full">
              <p className="text-sm text-gray-600">Showing</p>
              <p className="text-lg font-bold text-purple-600">{filteredPatients.length} patients</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Patient List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">AI-Prioritized Patient List</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {filteredPatients.map((patient, index) => (
            <motion.div
              key={patient.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="p-6 hover:bg-gray-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {patient.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-medium text-gray-900">{patient.name}</h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(patient.status)}`}>
                        {patient.status}
                      </span>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(patient.priority)}`}>
                        {patient.priority} Priority
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">Room {patient.room} • {patient.diagnosis}</p>
                    
                    {/* AI Risk Assessment */}
                    <div className="mb-3">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-xs font-medium text-gray-700">Risk Level:</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          patient.risk.level === 'High' ? 'bg-red-100 text-red-800' :
                          patient.risk.level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {patient.risk.level} Risk
                        </span>
                      </div>
                      {patient.risk.factors.length > 0 && (
                        <p className="text-xs text-gray-600">
                          Factors: {patient.risk.factors.join(', ')}
                        </p>
                      )}
                    </div>

                    {/* AI Care Recommendations */}
                    {patient.recommendations.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-medium text-gray-700 mb-1">AI Recommendations:</p>
                        <div className="space-y-1">
                          {patient.recommendations.slice(0, 2).map((rec, idx) => (
                            <div key={idx} className={`p-2 rounded text-xs ${
                              rec.priority === 'high' ? 'bg-red-50 border border-red-200' :
                              rec.priority === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
                              'bg-blue-50 border border-blue-200'
                            }`}>
                              <p className="font-medium">{rec.message}</p>
                              <button className="text-blue-600 hover:text-blue-800 mt-1">
                                {rec.action} →
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Vital Signs */}
                    <div className="flex items-center space-x-4 text-xs text-gray-600">
                      <span>BP: {patient.vitalSigns.bloodPressure}</span>
                      <span>HR: {patient.vitalSigns.heartRate} bpm</span>
                      <span>Temp: {patient.vitalSigns.temperature}°F</span>
                      <span>O2: {patient.vitalSigns.oxygenSaturation}%</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    View Details
                  </button>
                  <button className="text-green-600 hover:text-green-800 text-sm font-medium">
                    Update Vitals
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* AI Insights Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6"
      >
        <div className="flex items-center mb-4">
          <span className="text-xl mr-2">💡</span>
          <h2 className="text-lg font-semibold text-gray-900">AI Insights Summary</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Patient Prioritization</h3>
            <p className="text-sm text-gray-600">
              AI has prioritized patients based on risk factors, vital signs, and care needs
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Care Recommendations</h3>
            <p className="text-sm text-gray-600">
              Automated suggestions for monitoring, interventions, and management
            </p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Risk Assessment</h3>
            <p className="text-sm text-gray-600">
              Real-time risk scoring based on multiple clinical factors
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default PatientManagement 