import React from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function DoctorDirectory() {
  const { doctors, patients, currentUser } = useApp()

  const getDoctorPatients = (doctorId) => {
    return patients.filter(patient => patient.assignedDoctors.includes(doctorId))
  }

  const getWorkloadPercentage = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId)
    const currentPatients = getDoctorPatients(doctorId).length
    return Math.round((currentPatients / doctor.maxPatients) * 100)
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
          <h1 className="text-2xl font-bold text-gray-900">Doctor Directory</h1>
          <p className="text-gray-600 mt-1">
            Manage doctor profiles and workloads
          </p>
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
          <h3 className="text-sm font-medium text-gray-500">Total Doctors</h3>
          <p className="text-2xl font-bold text-gray-900">{doctors.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">On Call</h3>
          <p className="text-2xl font-bold text-green-600">
            {doctors.filter(d => d.isOnCall).length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Day Shift</h3>
          <p className="text-2xl font-bold text-blue-600">
            {doctors.filter(d => d.shift === 'day').length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Night Shift</h3>
          <p className="text-2xl font-bold text-purple-600">
            {doctors.filter(d => d.shift === 'night').length}
          </p>
        </div>
      </motion.div>

      {/* Doctor List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">All Doctors</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {doctors.map((doctor, index) => {
            const doctorPatients = getDoctorPatients(doctor.id)
            const workloadPercentage = getWorkloadPercentage(doctor.id)
            return (
              <motion.div
                key={doctor.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 hover:bg-gray-50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">
                        {doctor.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{doctor.name}</h3>
                      <p className="text-sm text-gray-500">{doctor.role} • {doctor.department}</p>
                      <p className="text-xs text-gray-400">{doctor.experience} experience</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">
                        {doctorPatients.length}/{doctor.maxPatients} patients
                      </p>
                      <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                        <div 
                          className={`h-2 rounded-full ${
                            workloadPercentage > 80 ? 'bg-red-500' :
                            workloadPercentage > 60 ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(workloadPercentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        doctor.shift === 'day' ? 'bg-blue-100 text-blue-800' :
                        doctor.shift === 'night' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {doctor.shift}
                      </span>
                      {doctor.isOnCall && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                          On Call
                        </span>
                      )}
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View Profile
                    </button>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}

export default DoctorDirectory 