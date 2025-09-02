import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  ShieldCheckIcon,
  HeartIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon
} from '@heroicons/react/24/outline'
import { useApp } from '../context/AppContext'

function PatientProfile() {
  const { patient, careTeam, updatePatient } = useApp()
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState(patient)

  const handleSave = () => {
    updatePatient(editForm)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditForm(patient)
    setIsEditing(false)
  }

  const handleInputChange = (field, value) => {
    setEditForm(prev => ({ ...prev, [field]: value }))
  }

  const handleAddMedication = () => {
    const newMedication = prompt('Enter medication name and dosage:')
    if (newMedication) {
      setEditForm(prev => ({
        ...prev,
        currentMedications: [...prev.currentMedications, newMedication]
      }))
    }
  }

  const handleRemoveMedication = (index) => {
    setEditForm(prev => ({
      ...prev,
      currentMedications: prev.currentMedications.filter((_, i) => i !== index)
    }))
  }

  const handleAddMedicalHistory = () => {
    const newCondition = prompt('Enter medical condition:')
    if (newCondition) {
      setEditForm(prev => ({
        ...prev,
        medicalHistory: [...prev.medicalHistory, newCondition]
      }))
    }
  }

  const handleRemoveMedicalHistory = (index) => {
    setEditForm(prev => ({
      ...prev,
      medicalHistory: prev.medicalHistory.filter((_, i) => i !== index)
    }))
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
          <h1 className="text-2xl font-bold text-gray-900">Patient Profile</h1>
          <p className="text-gray-600 mt-1">
            Manage your personal information and medical history
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={handleCancel}
                className="btn-secondary flex items-center"
              >
                <XMarkIcon className="h-4 w-4 mr-2" />
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="btn-primary flex items-center"
              >
                <CheckIcon className="h-4 w-4 mr-2" />
                Save Changes
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="btn-primary flex items-center"
            >
              <PencilIcon className="h-4 w-4 mr-2" />
              Edit Profile
            </button>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Personal Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                {isEditing ? (
                  <input
                    type="date"
                    value={editForm.dateOfBirth}
                    onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <CalendarIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.dateOfBirth}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <EnvelopeIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.email}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <PhoneIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.phone}</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Insurance Provider
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.insurance}
                    onChange={(e) => handleInputChange('insurance', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <ShieldCheckIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.insurance}</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Primary Care Physician
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editForm.primaryCarePhysician}
                    onChange={(e) => handleInputChange('primaryCarePhysician', e.target.value)}
                    className="input-field"
                  />
                ) : (
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <UserIcon className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{patient.primaryCarePhysician}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Medical History */}
          <div className="card mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Medical History</h2>
              {isEditing && (
                <button
                  onClick={handleAddMedicalHistory}
                  className="text-healthcare-600 hover:text-healthcare-700 text-sm font-medium flex items-center"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Condition
                </button>
              )}
            </div>
            <div className="space-y-2">
              {(isEditing ? editForm.medicalHistory : patient.medicalHistory).map((condition, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <HeartIcon className="h-5 w-5 text-red-400 mr-3" />
                    <span className="text-gray-900">{condition}</span>
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => handleRemoveMedicalHistory(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Current Medications */}
          <div className="card mt-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Current Medications</h2>
              {isEditing && (
                <button
                  onClick={handleAddMedication}
                  className="text-healthcare-600 hover:text-healthcare-700 text-sm font-medium flex items-center"
                >
                  <PlusIcon className="h-4 w-4 mr-1" />
                  Add Medication
                </button>
              )}
            </div>
            <div className="space-y-2">
              {(isEditing ? editForm.currentMedications : patient.currentMedications).map((medication, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-healthcare-600 rounded-full mr-3"></div>
                    <span className="text-gray-900">{medication}</span>
                  </div>
                  {isEditing && (
                    <button
                      onClick={() => handleRemoveMedication(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Care Team */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Care Team</h2>
            <div className="space-y-3">
              {careTeam.map((member) => (
                <div key={member.id} className="p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-healthcare-100 rounded-full flex items-center justify-center">
                      <span className="text-healthcare-600 text-sm font-medium">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.role}</p>
                      <p className="text-xs text-gray-500">{member.specialty}</p>
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center text-xs text-gray-600">
                          <PhoneIcon className="h-3 w-3 mr-1" />
                          {member.phone}
                        </div>
                        <div className="flex items-center text-xs text-gray-600">
                          <EnvelopeIcon className="h-3 w-3 mr-1" />
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                Download Medical Records
              </button>
              <button className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                Share Health Summary
              </button>
              <button className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                Update Emergency Contacts
              </button>
              <button className="w-full text-left p-2 text-sm text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                Request Medical History
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default PatientProfile 