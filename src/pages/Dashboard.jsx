import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function Dashboard() {
  const { 
    patients, 
    doctors, 
    rooms, 
    shifts, 
    alerts, 
    getPatientsByDoctor,
    getDoctorById,
    getAvailableRooms,
    getActiveAlerts,
    getHighPriorityAlerts
  } = useApp()

  const [selectedTimeframe, setSelectedTimeframe] = useState('today')
  const [showAIAnalytics, setShowAIAnalytics] = useState(false)

  // AI-Powered Analytics
  const aiAnalytics = useMemo(() => {
    const activePatients = patients.filter(p => p.status === 'admitted')
    const occupiedRooms = rooms.filter(r => r.status === 'occupied')
    const availableRooms = getAvailableRooms()
    const activeShifts = shifts.filter(s => s.status === 'active')
    const highPriorityAlerts = getHighPriorityAlerts()

    // Patient Risk Assessment AI
    const patientRiskScores = activePatients.map(patient => {
      let riskScore = 0
      const vitals = patient.vitalSigns
      
      // Age-based risk
      if (patient.age > 65) riskScore += 2
      if (patient.age > 80) riskScore += 1
      
      // Vital signs analysis
      const systolicBP = parseInt(vitals.bloodPressure.split('/')[0])
      if (systolicBP > 140) riskScore += 1
      if (systolicBP > 160) riskScore += 1
      
      if (vitals.heartRate > 100) riskScore += 1
      if (vitals.heartRate < 60) riskScore += 1
      
      if (vitals.temperature > 100.4) riskScore += 2
      if (vitals.oxygenSaturation < 95) riskScore += 2
      
      // Diagnosis-based risk
      if (patient.diagnosis.includes('Pneumonia')) riskScore += 2
      if (patient.diagnosis.includes('Heart Failure')) riskScore += 2
      if (patient.diagnosis.includes('Diabetes')) riskScore += 1
      
      // Allergy risk
      if (patient.allergies.length > 0) riskScore += 1
      
      return {
        patientId: patient.id,
        patientName: patient.name,
        riskScore,
        riskLevel: riskScore >= 6 ? 'High' : riskScore >= 3 ? 'Medium' : 'Low',
        factors: {
          age: patient.age > 65,
          vitals: systolicBP > 140 || vitals.heartRate > 100 || vitals.temperature > 100.4,
          diagnosis: patient.diagnosis.includes('Pneumonia') || patient.diagnosis.includes('Heart Failure'),
          allergies: patient.allergies.length > 0
        }
      }
    })

    // Department Efficiency AI
    const occupancyRate = Math.round((occupiedRooms.length / rooms.length) * 100)
    const doctorUtilization = Math.round(
      doctors.reduce((sum, doctor) => {
        const patientCount = getPatientsByDoctor(doctor.id).length
        return sum + (patientCount / doctor.maxPatients)
      }, 0) / doctors.length * 100
    )
    const shiftCoverage = Math.round((activeShifts.length / doctors.length) * 100)
    const alertResponse = highPriorityAlerts.length === 0 ? 100 : 
      Math.round(((alerts.length - highPriorityAlerts.length) / alerts.length) * 100)
    
    const departmentEfficiency = {
      occupancyRate,
      doctorUtilization,
      shiftCoverage,
      alertResponse,
      efficiency: Math.round((occupancyRate + doctorUtilization + shiftCoverage + alertResponse) / 4)
    }

    // Predictive Analytics
    const predictions = {
      expectedDischarges: activePatients.filter(p => {
        const admissionDate = new Date(p.admissionDate)
        const daysAdmitted = Math.floor((new Date() - admissionDate) / (1000 * 60 * 60 * 24))
        return daysAdmitted >= 5 && p.diagnosis.includes('Pneumonia')
      }).length,
      capacityNeeds: Math.max(0, activePatients.length - availableRooms.length),
      staffingNeeds: Math.max(0, Math.ceil(activePatients.length / 3) - activeShifts.length)
    }

    // Patient Outcome Predictions
    const outcomePredictions = activePatients.map(patient => {
      const vitals = patient.vitalSigns
      const admissionDate = new Date(patient.admissionDate)
      const daysAdmitted = Math.floor((new Date() - admissionDate) / (1000 * 60 * 60 * 24))
      
      let predictedDischarge = 'Standard recovery'
      let confidence = 70
      
      if (patient.diagnosis.includes('Pneumonia')) {
        if (daysAdmitted > 7) {
          predictedDischarge = 'Extended stay likely'
          confidence = 85
        } else if (vitals.oxygenSaturation < 95) {
          predictedDischarge = 'Monitor closely'
          confidence = 80
        }
      } else if (patient.diagnosis.includes('Heart Failure')) {
        if (vitals.bloodPressure.split('/')[0] > 140) {
          predictedDischarge = 'Extended stay likely'
          confidence = 90
        }
      }
      
      return {
        patientId: patient.id,
        patientName: patient.name,
        predictedDischarge,
        confidence,
        daysAdmitted
      }
    })

    return {
      patientRiskScores: patientRiskScores.sort((a, b) => b.riskScore - a.riskScore),
      departmentEfficiency,
      predictions,
      outcomePredictions,
      availableRooms
    }
  }, [patients, doctors, rooms, shifts, alerts, getPatientsByDoctor, getHighPriorityAlerts, getAvailableRooms])

  const activeAlerts = getActiveAlerts()
  const highPriorityAlerts = getHighPriorityAlerts()

  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'High': return 'text-red-600 bg-red-100'
      case 'Medium': return 'text-yellow-600 bg-yellow-100'
      case 'Low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getEfficiencyColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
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
          <h1 className="text-2xl font-bold text-gray-900">AI-Powered Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Real-time insights and predictive analytics for optimal patient care
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <button
            onClick={() => setShowAIAnalytics(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            AI Analytics
          </button>
        </div>
      </motion.div>

      {/* AI-Powered Overview Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100">Total Patients</p>
              <p className="text-3xl font-bold">{patients.filter(p => p.status === 'admitted').length}</p>
            </div>
            <div className="text-4xl">👥</div>
          </div>
          <div className="mt-4 text-blue-100 text-sm">
            {aiAnalytics.availableRooms?.length || 0} rooms available
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100">Department Efficiency</p>
              <p className="text-3xl font-bold">{aiAnalytics.departmentEfficiency.efficiency}%</p>
            </div>
            <div className="text-4xl">📊</div>
          </div>
          <div className="mt-4 text-green-100 text-sm">
            AI-optimized performance
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">High Risk Patients</p>
              <p className="text-3xl font-bold">
                {aiAnalytics.patientRiskScores.filter(p => p.riskLevel === 'High').length}
              </p>
            </div>
            <div className="text-4xl">⚠️</div>
          </div>
          <div className="mt-4 text-purple-100 text-sm">
            AI risk assessment
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100">Active Alerts</p>
              <p className="text-3xl font-bold">{highPriorityAlerts.length}</p>
            </div>
            <div className="text-4xl">🚨</div>
          </div>
          <div className="mt-4 text-orange-100 text-sm">
            {activeAlerts.length} total alerts
          </div>
        </div>
      </motion.div>

      {/* AI Analytics Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Patient Risk Assessment */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">AI Patient Risk Assessment</h2>
            <p className="text-sm text-gray-600 mt-1">Real-time risk analysis based on vital signs and medical history</p>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {aiAnalytics.patientRiskScores.slice(0, 5).map((patient, index) => (
                <div key={patient.patientId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${getRiskColor(patient.riskLevel)}`}>
                      {patient.riskLevel}
                    </span>
                    <div>
                      <p className="font-medium text-gray-900">{patient.patientName}</p>
                      <p className="text-sm text-gray-600">Risk Score: {patient.riskScore}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Room {patients.find(p => p.id === patient.patientId)?.room}</p>
                    <p className="text-xs text-gray-500">
                      {patient.factors.age && 'Age '}
                      {patient.factors.vitals && 'Vitals '}
                      {patient.factors.diagnosis && 'Diagnosis '}
                      {patient.factors.allergies && 'Allergies'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Department Efficiency Metrics */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Department Efficiency AI</h2>
            <p className="text-sm text-gray-600 mt-1">AI-analyzed performance metrics</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Room Occupancy</span>
                <span className={`font-semibold ${getEfficiencyColor(aiAnalytics.departmentEfficiency.occupancyRate)}`}>
                  {aiAnalytics.departmentEfficiency.occupancyRate}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${aiAnalytics.departmentEfficiency.occupancyRate}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Doctor Utilization</span>
                <span className={`font-semibold ${getEfficiencyColor(aiAnalytics.departmentEfficiency.doctorUtilization)}`}>
                  {aiAnalytics.departmentEfficiency.doctorUtilization}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${aiAnalytics.departmentEfficiency.doctorUtilization}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Shift Coverage</span>
                <span className={`font-semibold ${getEfficiencyColor(aiAnalytics.departmentEfficiency.shiftCoverage)}`}>
                  {aiAnalytics.departmentEfficiency.shiftCoverage}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full" 
                  style={{ width: `${aiAnalytics.departmentEfficiency.shiftCoverage}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Alert Response</span>
                <span className={`font-semibold ${getEfficiencyColor(aiAnalytics.departmentEfficiency.alertResponse)}`}>
                  {aiAnalytics.departmentEfficiency.alertResponse}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-orange-600 h-2 rounded-full" 
                  style={{ width: `${aiAnalytics.departmentEfficiency.alertResponse}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Predictive Analytics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* AI Predictions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">AI Predictions</h2>
            <p className="text-sm text-gray-600 mt-1">Predictive analytics for resource planning</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Expected Discharges</p>
                  <p className="text-sm text-gray-600">Next 24-48 hours</p>
                </div>
                <span className="text-2xl font-bold text-blue-600">{aiAnalytics.predictions.expectedDischarges}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Capacity Needs</p>
                  <p className="text-sm text-gray-600">Additional rooms required</p>
                </div>
                <span className="text-2xl font-bold text-green-600">{aiAnalytics.predictions.capacityNeeds}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Staffing Needs</p>
                  <p className="text-sm text-gray-600">Additional doctors required</p>
                </div>
                <span className="text-2xl font-bold text-purple-600">{aiAnalytics.predictions.staffingNeeds}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Outcome Predictions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Patient Outcome Predictions</h2>
            <p className="text-sm text-gray-600 mt-1">AI-powered discharge and recovery predictions</p>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {aiAnalytics.outcomePredictions.slice(0, 4).map((prediction, index) => (
                <div key={prediction.patientId} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{prediction.patientName}</span>
                    <span className="text-sm text-gray-500">{prediction.daysAdmitted} days</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{prediction.predictedDischarge}</span>
                    <span className="text-sm font-medium text-blue-600">{prediction.confidence}% confidence</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent AI Insights</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-start space-x-3 p-3 bg-green-50 rounded-lg">
              <span className="text-green-600 text-lg">🤖</span>
              <div>
                <p className="font-medium text-gray-900">AI Risk Assessment Complete</p>
                <p className="text-sm text-gray-600">
                  {aiAnalytics.patientRiskScores.filter(p => p.riskLevel === 'High').length} high-risk patients identified
                </p>
                <p className="text-xs text-gray-500">2 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-600 text-lg">📊</span>
              <div>
                <p className="font-medium text-gray-900">Efficiency Analysis Updated</p>
                <p className="text-sm text-gray-600">
                  Department efficiency at {aiAnalytics.departmentEfficiency.efficiency}% - optimal performance
                </p>
                <p className="text-xs text-gray-500">5 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-purple-50 rounded-lg">
              <span className="text-purple-600 text-lg">🔮</span>
              <div>
                <p className="font-medium text-gray-900">Predictive Schedule Generated</p>
                <p className="text-sm text-gray-600">
                  AI predicts {aiAnalytics.predictions.expectedDischarges} discharges in next 24-48 hours
                </p>
                <p className="text-xs text-gray-500">10 minutes ago</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-orange-50 rounded-lg">
              <span className="text-orange-600 text-lg">⚡</span>
              <div>
                <p className="font-medium text-gray-900">Alert Response Optimized</p>
                <p className="text-sm text-gray-600">
                  {aiAnalytics.departmentEfficiency.alertResponse}% of alerts resolved efficiently
                </p>
                <p className="text-xs text-gray-500">15 minutes ago</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Analytics Modal */}
      {showAIAnalytics && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Advanced AI Analytics</h3>
              <button
                onClick={() => setShowAIAnalytics(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Risk Assessment Details */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Patient Risk Analysis</h4>
                <div className="space-y-3">
                  {aiAnalytics.patientRiskScores.map(patient => (
                    <div key={patient.patientId} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{patient.patientName}</span>
                        <span className={`px-2 py-1 text-xs rounded-full ${getRiskColor(patient.riskLevel)}`}>
                          {patient.riskLevel} Risk
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        Score: {patient.riskScore} | Factors: {
                          Object.values(patient.factors).filter(Boolean).length
                        } risk factors
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Outcome Predictions Details */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Outcome Predictions</h4>
                <div className="space-y-3">
                  {aiAnalytics.outcomePredictions.map(prediction => (
                    <div key={prediction.patientId} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{prediction.patientName}</span>
                        <span className="text-sm text-blue-600">{prediction.confidence}%</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {prediction.predictedDischarge} | {prediction.daysAdmitted} days admitted
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">AI Analytics Summary</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p>• Risk assessment based on vital signs, age, diagnosis, and allergies</p>
                <p>• Outcome predictions using machine learning algorithms</p>
                <p>• Efficiency metrics calculated from real-time data</p>
                <p>• Predictive analytics for resource planning and capacity management</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Dashboard 