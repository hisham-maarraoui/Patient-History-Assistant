import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'

function RoomManagement() {
  const { rooms, patients, doctors, updateRoomStatus, assignPatientToRoom, getPatientById, getDoctorById } = useApp()
  const [selectedFloor, setSelectedFloor] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedWing, setSelectedWing] = useState('all')
  const [showAssignmentModal, setShowAssignmentModal] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [selectedPatient, setSelectedPatient] = useState('')

  const availableRooms = rooms.filter(room => room.status === 'available')
  const occupiedRooms = rooms.filter(room => room.status === 'occupied')
  const maintenanceRooms = rooms.filter(room => room.status === 'maintenance')
  const cleaningRooms = rooms.filter(room => room.status === 'cleaning')

  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const matchesFloor = selectedFloor === 'all' || room.floor.toString() === selectedFloor
      const matchesStatus = selectedStatus === 'all' || room.status === selectedStatus
      const matchesWing = selectedWing === 'all' || room.wing === selectedWing
      
      return matchesFloor && matchesStatus && matchesWing
    })
  }, [rooms, selectedFloor, selectedStatus, selectedWing])

  const getPatientInRoom = (roomId) => {
    return patients.find(patient => patient.room === roomId)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'occupied':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'cleaning':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available':
        return '✅'
      case 'occupied':
        return '👤'
      case 'maintenance':
        return '🔧'
      case 'cleaning':
        return '🧹'
      default:
        return '❓'
    }
  }

  const handleRoomStatusUpdate = (roomId, newStatus) => {
    updateRoomStatus(roomId, newStatus)
  }

  const handleAssignPatient = () => {
    if (selectedRoom && selectedPatient) {
      assignPatientToRoom(selectedPatient, selectedRoom.id)
      setShowAssignmentModal(false)
      setSelectedRoom(null)
      setSelectedPatient('')
    }
  }

  const availablePatients = patients.filter(patient => !patient.room || patient.room === '')

  const floors = [...new Set(rooms.map(room => room.floor))].sort()
  const wings = [...new Set(rooms.map(room => room.wing))].sort()

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Room Management</h1>
          <p className="text-gray-600 mt-1">
            Track room status, patient locations, and manage room assignments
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
          <h3 className="text-sm font-medium text-gray-500">Total Rooms</h3>
          <p className="text-2xl font-bold text-gray-900">{rooms.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Available</h3>
          <p className="text-2xl font-bold text-green-600">{availableRooms.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Occupied</h3>
          <p className="text-2xl font-bold text-blue-600">{occupiedRooms.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-500">Maintenance</h3>
          <p className="text-2xl font-bold text-yellow-600">{maintenanceRooms.length}</p>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Filters</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Floor</label>
            <select
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Floors</option>
              {floors.map(floor => (
                <option key={floor} value={floor}>Floor {floor}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="occupied">Occupied</option>
              <option value="maintenance">Maintenance</option>
              <option value="cleaning">Cleaning</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Wing</label>
            <select
              value={selectedWing}
              onChange={(e) => setSelectedWing(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Wings</option>
              {wings.map(wing => (
                <option key={wing} value={wing}>Wing {wing}</option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Room Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-lg shadow-sm border border-gray-200"
      >
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Room Status ({filteredRooms.length} rooms)</h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredRooms.map((room, index) => {
              const patient = getPatientInRoom(room.id)
              return (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`p-4 rounded-lg border ${getStatusColor(room.status)}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">{getStatusIcon(room.status)}</span>
                      <h3 className="font-semibold text-gray-900">Room {room.id}</h3>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      room.type === 'private' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {room.type}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    <p className="text-sm text-gray-600">Floor {room.floor}, Wing {room.wing}</p>
                    <div className="flex flex-wrap gap-1">
                      {room.equipment.map((item, idx) => (
                        <span key={idx} className="px-2 py-1 text-xs bg-white bg-opacity-50 rounded">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {patient ? (
                    <div className="bg-white bg-opacity-50 rounded p-3 mb-3">
                      <p className="font-medium text-gray-900">{patient.name}</p>
                      <p className="text-sm text-gray-600">Age: {patient.age} • {patient.gender}</p>
                      <p className="text-sm text-gray-600">{patient.diagnosis}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {patient.status}
                        </span>
                        {patient.allergies.length > 0 && (
                          <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                            Allergies
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      <p className="text-sm">No patient assigned</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    {room.status === 'available' && (
                      <button
                        onClick={() => {
                          setSelectedRoom(room)
                          setShowAssignmentModal(true)
                        }}
                        className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                      >
                        Assign Patient
                      </button>
                    )}
                    {room.status === 'occupied' && (
                      <button
                        onClick={() => handleRoomStatusUpdate(room.id, 'available')}
                        className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                      >
                        Discharge
                      </button>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>

      {/* Room Assignment Modal */}
      {showAssignmentModal && selectedRoom && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg p-6 max-w-md w-full mx-4"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Assign Patient to Room {selectedRoom.id}
            </h3>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Patient</label>
              <select
                value={selectedPatient}
                onChange={(e) => setSelectedPatient(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Choose a patient...</option>
                {availablePatients.map(patient => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name} - {patient.diagnosis}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                onClick={() => {
                  setShowAssignmentModal(false)
                  setSelectedRoom(null)
                  setSelectedPatient('')
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignPatient}
                disabled={!selectedPatient}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Assign Patient
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Room Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {/* Occupancy by Floor */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Occupancy by Floor</h3>
          <div className="space-y-3">
            {floors.map(floor => {
              const floorRooms = rooms.filter(r => r.floor === floor)
              const occupiedRooms = floorRooms.filter(r => r.status === 'occupied').length
              const occupancyRate = Math.round((occupiedRooms / floorRooms.length) * 100)
              
              return (
                <div key={floor} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Floor {floor}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">
                      {occupiedRooms}/{floorRooms.length} rooms
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      occupancyRate > 80 ? 'bg-red-100 text-red-800' :
                      occupancyRate > 60 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {occupancyRate}%
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Equipment Status */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Equipment Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Rooms with Oxygen</span>
              <span className="text-sm text-gray-600">
                {rooms.filter(r => r.equipment.includes('oxygen')).length} rooms
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Rooms with Monitors</span>
              <span className="text-sm text-gray-600">
                {rooms.filter(r => r.equipment.includes('monitor')).length} rooms
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Private Rooms</span>
              <span className="text-sm text-gray-600">
                {rooms.filter(r => r.type === 'private').length} rooms
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Semi-Private Rooms</span>
              <span className="text-sm text-gray-600">
                {rooms.filter(r => r.type === 'semi-private').length} rooms
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default RoomManagement 