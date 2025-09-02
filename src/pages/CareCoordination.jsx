import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function CareCoordination() {
  const { 
    patients, 
    doctors, 
    alerts, 
    addAlert, 
    updatePatientNotes, 
    assignPatientToDoctor,
    removePatientFromDoctor,
    getPatientsByDoctor,
    getAlertsByPatient,
    getDoctorById
  } = useApp()
  
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [selectedDoctor, setSelectedDoctor] = useState('all')
  const [showHandoffModal, setShowHandoffModal] = useState(false)
  const [showCarePlanModal, setShowCarePlanModal] = useState(false)
  const [handoffData, setHandoffData] = useState({
    fromDoctor: '',
    toDoctor: '',
    patientId: '',
    handoffNotes: '',
    priority: 'medium'
  })
  const [carePlanData, setCarePlanData] = useState({
    patientId: '',
    diagnosis: '',
    treatmentPlan: '',
    medications: '',
    followUp: '',
    specialists: []
  })

  const activePatients = patients.filter(p => p.status === 'admitted')
  const onCallDoctors = doctors.filter(d => d.isOnCall)
  const highPriorityAlerts = alerts.filter(a => a.priority === 'high' && a.status === 'active')

  const filteredPatients = useMemo(() => {
    if (selectedDoctor === 'all') return activePatients
    return getPatientsByDoctor(selectedDoctor)
  }, [activePatients, selectedDoctor, getPatientsByDoctor])

  const getPatientCareTeam = (patient) => {
    return patient.assignedDoctors.map(doctorId => getDoctorById(doctorId)).filter(Boolean)
  }

  const getPatientAlerts = (patientId) => {
    return getAlertsByPatient(patientId).filter(alert => alert.status === 'active')
  }

  const handleHandoff = () => {
    if (handoffData.fromDoctor && handoffData.toDoctor && handoffData.patientId) {
      // Remove from current doctor
      removePatientFromDoctor(handoffData.patientId, handoffData.fromDoctor)
      
      // Assign to new doctor
      assignPatientToDoctor(handoffData.patientId, handoffData.toDoctor, true)
      
      // Add handoff alert
      const patient = patients.find(p => p.id === handoffData.patientId)
      addAlert({
        type: 'handoff',
        title: 'Patient Handoff',
        message: `Patient ${patient.name} handed off from ${getDoctorById(handoffData.fromDoctor)?.name} to ${getDoctorById(handoffData.toDoctor)?.name}`,
        priority: handoffData.priority,
        patientId: handoffData.patientId,
        doctorId: handoffData.toDoctor,
        status: 'active',
        category: 'handoff',
        handoffNotes: handoffData.handoffNotes
      })
      
      // Update patient notes
      updatePatientNotes(handoffData.patientId, 
        `${new Date().toLocaleString()}: Patient handed off to ${getDoctorById(handoffData.toDoctor)?.name}. Notes: ${handoffData.handoffNotes}`
      )
      
      setShowHandoffModal(false)
      setHandoffData({
        fromDoctor: '',
        toDoctor: '',
        patientId: '',
        handoffNotes: '',
        priority: 'medium'
      })
    }
  }

  const handleCreateCarePlan = () => {
    if (carePlanData.patientId) {
      const patient = patients.find(p => p.id === carePlanData.patientId)
      updatePatientNotes(carePlanData.patientId, 
        `Care Plan Created: ${new Date().toLocaleString()}\nDiagnosis: ${carePlanData.diagnosis}\nTreatment Plan: ${carePlanData.treatmentPlan}\nMedications: ${carePlanData.medications}\nFollow-up: ${carePlanData.followUp}`
      )
      
      addAlert({
        type: 'care_plan',
        title: 'Care Plan Updated',
        message: `New care plan created for ${patient.name}`,
        priority: 'medium',
        patientId: carePlanData.patientId,
        status: 'active',
        category: 'care_plan'
      })
      
      setShowCarePlanModal(false)
      setCarePlanData({
        patientId: '',
        diagnosis: '',
        treatmentPlan: '',
        medications: '',
        followUp: '',
        specialists: []
      })
    }
  }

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Care Coordination</h1>
          <p className="text-gray-600 mt-1">
            Manage patient handoffs, care plans, and interdisciplinary communication
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowHandoffModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            New Handoff
          </button>
          <button
            onClick={() => setShowCarePlanModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Create Care Plan
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Active Patients</h3>
          <p className="text-2xl font-bold text-gray-900">{activePatients.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">On-Call Doctors</h3>
          <p className="text-2xl font-bold text-blue-600">{onCallDoctors.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">High Priority Alerts</h3>
          <p className="text-2xl font-bold text-red-600">{highPriorityAlerts.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Care Teams</h3>
          <p className="text-2xl font-bold text-green-600">{doctors.length}</p>
        </div>
      </motion.div>

      {/* Filters and Patient List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Patient List */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Patient Care Coordination</h2>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Doctors</option>
                {doctors.map(doctor => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {filteredPatients.map((patient, index) => {
                const careTeam = getPatientCareTeam(patient)
                const patientAlerts = getPatientAlerts(patient.id)
                
                return (
                  <motion.div
                    key={patient.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedPatient?.id === patient.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedPatient(patient)}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <h3 className="font-semibold text-gray-900">{patient.name}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(patient.status)}`}>
                          {patient.status}
                        </span>
                        {patientAlerts.length > 0 && (
                          <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                            {patientAlerts.length} alerts
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">Room {patient.room}</span>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Diagnosis:</span> {patient.diagnosis}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Age:</span> {patient.age} • {patient.gender}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600 mb-2">
                          <span className="font-medium">Primary Doctor:</span> {getDoctorById(patient.primaryDoctor)?.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Care Team:</span> {careTeam.length} members
                        </p>
                      </div>
                    </div>
                    
                    {patientAlerts.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs font-medium text-gray-700 mb-2">Active Alerts:</p>
                        <div className="space-y-1">
                          {patientAlerts.slice(0, 2).map(alert => (
                            <div key={alert.id} className="text-xs text-red-600">
                              • {alert.message}
                            </div>
                          ))}
                          {patientAlerts.length > 2 && (
                            <div className="text-xs text-gray-500">
                              +{patientAlerts.length - 2} more alerts
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Patient Details */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Patient Details</h2>
          </div>
          <div className="p-6">
            {selectedPatient ? (
              <div className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Patient Information</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Name:</span> {selectedPatient.name}</p>
                    <p><span className="font-medium">Age:</span> {selectedPatient.age} years</p>
                    <p><span className="font-medium">Gender:</span> {selectedPatient.gender}</p>
                    <p><span className="font-medium">Room:</span> {selectedPatient.room}</p>
                    <p><span className="font-medium">Status:</span> 
                      <span className={`ml-2 px-2 py-1 text-xs rounded-full ${getStatusColor(selectedPatient.status)}`}>
                        {selectedPatient.status}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Care Team */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Care Team</h3>
                  <div className="space-y-2">
                    {getPatientCareTeam(selectedPatient).map(doctor => (
                      <div key={doctor.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium text-sm">{doctor.name}</p>
                          <p className="text-xs text-gray-600">{doctor.specialization}</p>
                        </div>
                        {doctor.isOnCall && (
                          <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">
                            On Call
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vital Signs */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Latest Vital Signs</h3>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="font-medium">Blood Pressure</p>
                      <p className="text-gray-600">{selectedPatient.vitalSigns.bloodPressure}</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="font-medium">Heart Rate</p>
                      <p className="text-gray-600">{selectedPatient.vitalSigns.heartRate} bpm</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="font-medium">Temperature</p>
                      <p className="text-gray-600">{selectedPatient.vitalSigns.temperature}°F</p>
                    </div>
                    <div className="p-2 bg-gray-50 rounded">
                      <p className="font-medium">O2 Saturation</p>
                      <p className="text-gray-600">{selectedPatient.vitalSigns.oxygenSaturation}%</p>
                    </div>
                  </div>
                </div>

                {/* Medications */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Current Medications</h3>
                  <div className="space-y-1">
                    {selectedPatient.medications.map((med, index) => (
                      <div key={index} className="text-sm p-2 bg-blue-50 rounded">
                        {med}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Allergies */}
                {selectedPatient.allergies.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-3">Allergies</h3>
                    <div className="space-y-1">
                      {selectedPatient.allergies.map((allergy, index) => (
                        <div key={index} className="text-sm p-2 bg-red-50 text-red-800 rounded">
                          {allergy}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Notes */}
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3">Recent Notes</h3>
                  <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                    {selectedPatient.notes || 'No recent notes'}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <p>Select a patient to view details</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Handoff Modal */}
      {showHandoffModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Handoff</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From Doctor</label>
                <select
                  value={handoffData.fromDoctor}
                  onChange={(e) => setHandoffData({...handoffData, fromDoctor: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select doctor...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Doctor</label>
                <select
                  value={handoffData.toDoctor}
                  onChange={(e) => setHandoffData({...handoffData, toDoctor: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select doctor...</option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>{doctor.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
                <select
                  value={handoffData.patientId}
                  onChange={(e) => setHandoffData({...handoffData, patientId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select patient...</option>
                  {activePatients.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name} - {patient.room}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <select
                  value={handoffData.priority}
                  onChange={(e) => setHandoffData({...handoffData, priority: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Handoff Notes</label>
                <textarea
                  value={handoffData.handoffNotes}
                  onChange={(e) => setHandoffData({...handoffData, handoffNotes: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter handoff notes..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowHandoffModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleHandoff}
                disabled={!handoffData.fromDoctor || !handoffData.toDoctor || !handoffData.patientId}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Complete Handoff
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Care Plan Modal */}
      {showCarePlanModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-lg w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Care Plan</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient</label>
                <select
                  value={carePlanData.patientId}
                  onChange={(e) => setCarePlanData({...carePlanData, patientId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select patient...</option>
                  {activePatients.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name} - {patient.diagnosis}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Diagnosis</label>
                <input
                  type="text"
                  value={carePlanData.diagnosis}
                  onChange={(e) => setCarePlanData({...carePlanData, diagnosis: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter diagnosis..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Treatment Plan</label>
                <textarea
                  value={carePlanData.treatmentPlan}
                  onChange={(e) => setCarePlanData({...carePlanData, treatmentPlan: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter treatment plan..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Medications</label>
                <textarea
                  value={carePlanData.medications}
                  onChange={(e) => setCarePlanData({...carePlanData, medications: e.target.value})}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter medications..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Follow-up Plan</label>
                <textarea
                  value={carePlanData.followUp}
                  onChange={(e) => setCarePlanData({...carePlanData, followUp: e.target.value})}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter follow-up plan..."
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCarePlanModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCarePlan}
                disabled={!carePlanData.patientId}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Care Plan
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default CareCoordination 