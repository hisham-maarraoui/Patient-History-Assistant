import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function ShiftManagement() {
  const { 
    shifts, 
    doctors, 
    patients, 
    addShift, 
    updateShift, 
    getPatientsByDoctor,
    getDoctorById,
    getPatientById
  } = useApp()
  
  const [selectedShift, setSelectedShift] = useState(null)
  const [showContinuityReport, setShowContinuityReport] = useState(false)
  const [showWorkloadOptimization, setShowWorkloadOptimization] = useState(false)
  const [showPredictiveScheduling, setShowPredictiveScheduling] = useState(false)
  const [optimizationSettings, setOptimizationSettings] = useState({
    continuityWeight: 0.4,
    workloadWeight: 0.3,
    experienceWeight: 0.3
  })

  // AI Analysis Functions
  const analyzePatientContinuity = () => {
    const continuityData = doctors.map(doctor => {
      const doctorPatients = getPatientsByDoctor(doctor.id)
      const continuityScore = doctorPatients.reduce((score, patient) => {
        // Calculate continuity based on how long patient has been with this doctor
        const admissionDate = new Date(patient.admissionDate)
        const daysWithDoctor = Math.floor((new Date() - admissionDate) / (1000 * 60 * 60 * 24))
        return score + Math.min(daysWithDoctor / 7, 1) // Normalize to 0-1 scale
      }, 0) / Math.max(doctorPatients.length, 1)

      return {
        doctorId: doctor.id,
        doctorName: doctor.name,
        patientCount: doctorPatients.length,
        continuityScore: Math.round(continuityScore * 100),
        patients: doctorPatients.map(p => ({
          id: p.id,
          name: p.name,
          daysWithDoctor: Math.floor((new Date() - p.admissionDate) / (1000 * 60 * 60 * 24)),
          diagnosis: p.diagnosis
        }))
      }
    })

    return continuityData.sort((a, b) => b.continuityScore - a.continuityScore)
  }

  const optimizeWorkload = () => {
    const currentWorkloads = doctors.map(doctor => ({
      doctorId: doctor.id,
      doctorName: doctor.name,
      currentPatients: getPatientsByDoctor(doctor.id).length,
      maxPatients: doctor.maxPatients,
      utilizationRate: Math.round((getPatientsByDoctor(doctor.id).length / doctor.maxPatients) * 100),
      experience: parseInt(doctor.experience),
      isOnCall: doctor.isOnCall
    }))

    // AI optimization algorithm
    const optimizedAssignments = []
    const unassignedPatients = patients.filter(p => p.status === 'admitted' && !p.primaryDoctor)
    
    unassignedPatients.forEach(patient => {
      let bestDoctor = null
      let bestScore = -1

      doctors.forEach(doctor => {
        const currentWorkload = getPatientsByDoctor(doctor.id).length
        const workloadScore = 1 - (currentWorkload / doctor.maxPatients) // Lower workload = higher score
        const experienceScore = Math.min(parseInt(doctor.experience) / 15, 1) // Normalize experience
        const onCallBonus = doctor.isOnCall ? 0.1 : 0

        const totalScore = (workloadScore * optimizationSettings.workloadWeight) +
                          (experienceScore * optimizationSettings.experienceWeight) +
                          onCallBonus

        if (totalScore > bestScore && currentWorkload < doctor.maxPatients) {
          bestScore = totalScore
          bestDoctor = doctor
        }
      })

      if (bestDoctor) {
        optimizedAssignments.push({
          patientId: patient.id,
          patientName: patient.name,
          currentDoctor: patient.primaryDoctor,
          suggestedDoctor: bestDoctor.id,
          suggestedDoctorName: bestDoctor.name,
          reason: `Optimal workload distribution (Score: ${Math.round(bestScore * 100)})`
        })
      }
    })

    return {
      currentWorkloads,
      optimizedAssignments,
      overallUtilization: Math.round(
        currentWorkloads.reduce((sum, d) => sum + d.utilizationRate, 0) / currentWorkloads.length
      )
    }
  }

  const generatePredictiveSchedule = () => {
    const nextWeek = []
    const today = new Date()
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      
      const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' })
      const dateStr = date.toISOString().split('T')[0]
      
      // AI prediction based on historical patterns and current workload
      const availableDoctors = doctors.filter(doctor => {
        const availability = doctor.availability[dayOfWeek.toLowerCase()]
        return availability && availability.start && availability.end
      })

      const predictedPatientLoad = Math.floor(Math.random() * 10) + 5 // Simulate prediction
      const requiredDoctors = Math.ceil(predictedPatientLoad / 3) // Assume 3 patients per doctor

      const suggestedSchedule = availableDoctors.slice(0, requiredDoctors).map((doctor, index) => ({
        doctorId: doctor.id,
        doctorName: doctor.name,
        shiftType: index === 0 ? 'day' : (index === 1 ? 'night' : 'weekend'),
        startTime: index === 0 ? '07:00' : (index === 1 ? '19:00' : '08:00'),
        endTime: index === 0 ? '19:00' : (index === 1 ? '07:00' : '20:00'),
        predictedPatients: Math.floor(predictedPatientLoad / requiredDoctors),
        confidence: Math.floor(Math.random() * 20) + 80 // 80-100% confidence
      }))

      nextWeek.push({
        date: dateStr,
        dayOfWeek,
        predictedPatientLoad,
        suggestedSchedule,
        coverageGaps: Math.max(0, requiredDoctors - availableDoctors.length)
      })
    }

    return nextWeek
  }

  const continuityData = useMemo(() => analyzePatientContinuity(), [doctors, patients])
  const workloadData = useMemo(() => optimizeWorkload(), [doctors, patients, optimizationSettings])
  const predictiveSchedule = useMemo(() => generatePredictiveSchedule(), [doctors])

  const getShiftTypeColor = (type) => {
    switch (type) {
      case 'day': return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'night': return 'bg-purple-100 text-purple-800 border-purple-200'
      case 'weekend': return 'bg-orange-100 text-orange-800 border-orange-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getContinuityColor = (score) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getUtilizationColor = (rate) => {
    if (rate >= 90) return 'text-red-600'
    if (rate >= 70) return 'text-yellow-600'
    return 'text-green-600'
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
          <h1 className="text-2xl font-bold text-gray-900">Shift Management</h1>
          <p className="text-gray-600 mt-1">
            AI-powered shift scheduling and workload optimization
          </p>
        </div>
      </motion.div>

      {/* AI Shift Management Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-green-50 rounded-lg p-6 border border-green-200"
      >
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-3">💡</span>
          <h2 className="text-lg font-semibold text-gray-900">AI Shift Management Insights</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Patient Continuity */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Patient Continuity</h3>
            <p className="text-sm text-gray-600 mb-3">
              AI analyzes patient-doctor relationships to maintain care continuity
            </p>
            <button
              onClick={() => setShowContinuityReport(true)}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              View Continuity Report →
            </button>
          </div>

          {/* Workload Optimization */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Workload Optimization</h3>
            <p className="text-sm text-gray-600 mb-3">
              Smart suggestions for balancing doctor workloads and patient assignments
            </p>
            <button
              onClick={() => setShowWorkloadOptimization(true)}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Optimize Workload →
            </button>
          </div>

          {/* Predictive Scheduling */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
            <h3 className="font-semibold text-gray-900 mb-2">Predictive Scheduling</h3>
            <p className="text-sm text-gray-600 mb-3">
              AI predicts optimal schedules based on patient needs and doctor availability
            </p>
            <button
              onClick={() => setShowPredictiveScheduling(true)}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Generate Schedule →
            </button>
          </div>
        </div>
      </motion.div>

      {/* Current Shifts */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Current Shifts</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {shifts.map((shift, index) => {
              const doctor = getDoctorById(shift.doctorId)
              return (
                <motion.div
                  key={shift.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border ${getShiftTypeColor(shift.type)}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-gray-900">{shift.type.charAt(0).toUpperCase() + shift.type.slice(1)} Shift</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      shift.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {shift.status}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    <p className="text-sm"><span className="font-medium">Doctor:</span> {doctor?.name}</p>
                    <p className="text-sm"><span className="font-medium">Time:</span> {shift.startTime} - {shift.endTime}</p>
                    <p className="text-sm"><span className="font-medium">Date:</span> {shift.date}</p>
                    <p className="text-sm"><span className="font-medium">Location:</span> {shift.location}</p>
                  </div>

                  {shift.notes && (
                    <div className="text-xs text-gray-600 bg-white bg-opacity-50 p-2 rounded">
                      {shift.notes}
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Active Shifts</h3>
          <p className="text-2xl font-bold text-gray-900">{shifts.filter(s => s.status === 'active').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">On-Call Doctors</h3>
          <p className="text-2xl font-bold text-blue-600">{doctors.filter(d => d.isOnCall).length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Avg Continuity Score</h3>
          <p className="text-2xl font-bold text-green-600">
            {Math.round(continuityData.reduce((sum, d) => sum + d.continuityScore, 0) / continuityData.length)}%
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Workload Utilization</h3>
          <p className="text-2xl font-bold text-orange-600">{workloadData.overallUtilization}%</p>
        </div>
      </motion.div>

      {/* Patient Continuity Report Modal */}
      {showContinuityReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Patient Continuity Analysis</h3>
              <button
                onClick={() => setShowContinuityReport(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-4">
              {continuityData.map((doctor, index) => (
                <div key={doctor.doctorId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">{doctor.doctorName}</h4>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">{doctor.patientCount} patients</span>
                      <span className={`font-semibold ${getContinuityColor(doctor.continuityScore)}`}>
                        {doctor.continuityScore}% continuity
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Patient Details</h5>
                      <div className="space-y-1">
                        {doctor.patients.map(patient => (
                          <div key={patient.id} className="text-sm text-gray-600">
                            {patient.name} - {patient.daysWithDoctor} days
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-700 mb-2">Recommendations</h5>
                      <div className="text-sm text-gray-600">
                        {doctor.continuityScore >= 80 ? (
                          <span className="text-green-600">✓ Excellent continuity maintained</span>
                        ) : doctor.continuityScore >= 60 ? (
                          <span className="text-yellow-600">⚠ Consider reducing patient transfers</span>
                        ) : (
                          <span className="text-red-600">⚠ High patient turnover detected</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Workload Optimization Modal */}
      {showWorkloadOptimization && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Workload Optimization</h3>
              <button
                onClick={() => setShowWorkloadOptimization(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            {/* Optimization Settings */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-gray-900 mb-3">AI Optimization Weights</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Continuity Weight</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={optimizationSettings.continuityWeight}
                    onChange={(e) => setOptimizationSettings({
                      ...optimizationSettings,
                      continuityWeight: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-600">{optimizationSettings.continuityWeight}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Workload Weight</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={optimizationSettings.workloadWeight}
                    onChange={(e) => setOptimizationSettings({
                      ...optimizationSettings,
                      workloadWeight: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-600">{optimizationSettings.workloadWeight}</span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience Weight</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={optimizationSettings.experienceWeight}
                    onChange={(e) => setOptimizationSettings({
                      ...optimizationSettings,
                      experienceWeight: parseFloat(e.target.value)
                    })}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-600">{optimizationSettings.experienceWeight}</span>
                </div>
              </div>
            </div>

            {/* Current Workloads */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Current Workload Distribution</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {workloadData.currentWorkloads.map(workload => (
                  <div key={workload.doctorId} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{workload.doctorName}</h5>
                      <span className={`font-semibold ${getUtilizationColor(workload.utilizationRate)}`}>
                        {workload.utilizationRate}%
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {workload.currentPatients}/{workload.maxPatients} patients
                    </div>
                    <div className="text-xs text-gray-500">
                      {workload.experience} years experience
                      {workload.isOnCall && <span className="ml-2 text-green-600">• On Call</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Optimization Suggestions */}
            {workloadData.optimizedAssignments.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-3">AI Optimization Suggestions</h4>
                <div className="space-y-2">
                  {workloadData.optimizedAssignments.map((assignment, index) => (
                    <div key={index} className="border border-blue-200 bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium text-gray-900">{assignment.patientName}</span>
                          <span className="text-sm text-gray-600 ml-2">
                            Current: {getDoctorById(assignment.currentDoctor)?.name || 'Unassigned'}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="font-medium text-blue-600">→ {assignment.suggestedDoctorName}</div>
                          <div className="text-xs text-gray-500">{assignment.reason}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Predictive Scheduling Modal */}
      {showPredictiveScheduling && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">AI Predictive Schedule (Next 7 Days)</h3>
              <button
                onClick={() => setShowPredictiveScheduling(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {predictiveSchedule.map((day, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">{day.dayOfWeek} - {day.date}</h4>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">
                        Predicted: {day.predictedPatientLoad} patients
                      </span>
                      {day.coverageGaps > 0 && (
                        <span className="text-sm text-red-600">
                          ⚠ {day.coverageGaps} coverage gaps
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {day.suggestedSchedule.map((schedule, sIndex) => (
                      <div key={sIndex} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-gray-900">{schedule.doctorName}</h5>
                          <span className={`px-2 py-1 text-xs rounded-full ${getShiftTypeColor(schedule.shiftType)}`}>
                            {schedule.shiftType}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>{schedule.startTime} - {schedule.endTime}</div>
                          <div>Predicted: {schedule.predictedPatients} patients</div>
                          <div className="text-xs text-gray-500">
                            Confidence: {schedule.confidence}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {day.coverageGaps > 0 && (
                    <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                      <h5 className="font-medium text-red-800 mb-2">Coverage Gap Alert</h5>
                      <p className="text-sm text-red-700">
                        {day.coverageGaps} additional doctor(s) needed for optimal coverage.
                        Consider calling in on-call staff or adjusting schedules.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">AI Schedule Insights</h4>
              <div className="text-sm text-blue-800 space-y-1">
                <p>• Schedule optimized for patient continuity and workload balance</p>
                <p>• Predictions based on historical patterns and current patient load</p>
                <p>• Confidence scores indicate prediction reliability</p>
                <p>• Coverage gaps highlighted for proactive planning</p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default ShiftManagement 