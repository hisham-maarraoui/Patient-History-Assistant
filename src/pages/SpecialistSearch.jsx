import React, { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  MapPinIcon,
  ClockIcon,
  PhoneIcon,
  CalendarIcon,
  CheckIcon,
  XMarkIcon,
  UserGroupIcon
} from '@heroicons/react/24/outline'
import { useApp } from '../context/AppContext'

function SpecialistSearch() {
  const { specialists, patient, addAppointment } = useApp()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('')
  const [selectedInsurance, setSelectedInsurance] = useState('')
  const [sortBy, setSortBy] = useState('rating')
  const [showFilters, setShowFilters] = useState(false)

  const specialties = [...new Set(specialists.map(s => s.specialty))]
  const insuranceProviders = [...new Set(specialists.flatMap(s => s.acceptsInsurance))]

  const filteredSpecialists = useMemo(() => {
    return specialists
      .filter(specialist => {
        const matchesSearch = specialist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            specialist.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            specialist.location.toLowerCase().includes(searchTerm.toLowerCase())
        
        const matchesSpecialty = !selectedSpecialty || specialist.specialty === selectedSpecialty
        const matchesInsurance = !selectedInsurance || specialist.acceptsInsurance.includes(selectedInsurance)
        
        return matchesSearch && matchesSpecialty && matchesInsurance
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'rating':
            return b.rating - a.rating
          case 'availability':
            return new Date(a.nextAvailable) - new Date(b.nextAvailable)
          case 'name':
            return a.name.localeCompare(b.name)
          default:
            return 0
        }
      })
  }, [specialists, searchTerm, selectedSpecialty, selectedInsurance, sortBy])

  const handleBookAppointment = (specialist) => {
    const newAppointment = {
      id: `A${Date.now()}`,
      specialist: specialist.name,
      specialty: specialist.specialty,
      date: specialist.nextAvailable,
      time: '10:00 AM', // This would be selected by user
      status: 'scheduled',
      location: specialist.location,
      address: specialist.address,
      notes: `New appointment with ${specialist.name}`
    }
    
    addAppointment(newAppointment)
    // In a real app, this would open a booking modal
    alert(`Appointment scheduled with ${specialist.name} for ${specialist.nextAvailable}`)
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
          <h1 className="text-2xl font-bold text-gray-900">Find Specialists</h1>
          <p className="text-gray-600 mt-1">
            Search for specialists in your area and book appointments easily
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      </motion.div>

      {/* Search and Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-4"
      >
        {/* Search Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name, specialty, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>

        {/* Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="card"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Specialty Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Specialty
                </label>
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Specialties</option>
                  {specialties.map(specialty => (
                    <option key={specialty} value={specialty}>{specialty}</option>
                  ))}
                </select>
              </div>

              {/* Insurance Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Insurance
                </label>
                <select
                  value={selectedInsurance}
                  onChange={(e) => setSelectedInsurance(e.target.value)}
                  className="input-field"
                >
                  <option value="">All Insurance</option>
                  {insuranceProviders.map(insurance => (
                    <option key={insurance} value={insurance}>{insurance}</option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field"
                >
                  <option value="rating">Highest Rating</option>
                  <option value="availability">Earliest Available</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
            </div>

            {/* Active Filters */}
            {(selectedSpecialty || selectedInsurance) && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Active filters:</span>
                  {selectedSpecialty && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-healthcare-100 text-healthcare-800">
                      {selectedSpecialty}
                      <button
                        onClick={() => setSelectedSpecialty('')}
                        className="ml-1 text-healthcare-600 hover:text-healthcare-800"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {selectedInsurance && (
                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-healthcare-100 text-healthcare-800">
                      {selectedInsurance}
                      <button
                        onClick={() => setSelectedInsurance('')}
                        className="ml-1 text-healthcare-600 hover:text-healthcare-800"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </motion.div>

      {/* Results */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-600">
            {filteredSpecialists.length} specialist{filteredSpecialists.length !== 1 ? 's' : ''} found
          </p>
        </div>

        {filteredSpecialists.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSpecialists.map((specialist) => (
              <motion.div
                key={specialist.id}
                whileHover={{ scale: 1.02 }}
                className="card hover:shadow-lg transition-all duration-200"
              >
                <div className="flex items-start space-x-4">
                  <img
                    src={specialist.image}
                    alt={specialist.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{specialist.name}</h3>
                        <p className="text-healthcare-600 font-medium">{specialist.specialty}</p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center">
                          <StarIcon className="h-4 w-4 text-yellow-400" />
                          <span className="ml-1 text-sm font-medium">{specialist.rating}</span>
                          <span className="text-gray-500 text-sm ml-1">({specialist.reviews})</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPinIcon className="h-4 w-4 mr-2" />
                        {specialist.location}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <ClockIcon className="h-4 w-4 mr-2" />
                        Next available: {specialist.nextAvailable}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <PhoneIcon className="h-4 w-4 mr-2" />
                        {specialist.phone}
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="flex flex-wrap gap-1 mb-3">
                        {specialist.acceptsInsurance.map(insurance => (
                          <span
                            key={insurance}
                            className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              insurance === patient.insurance
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {insurance}
                            {insurance === patient.insurance && (
                              <CheckIcon className="h-3 w-3 ml-1" />
                            )}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                          Languages: {specialist.languages.join(', ')}
                        </div>
                        <button
                          onClick={() => handleBookAppointment(specialist)}
                          className="btn-primary flex items-center"
                        >
                          <CalendarIcon className="h-4 w-4 mr-2" />
                          Book Appointment
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No specialists found</h3>
            <p className="text-gray-500 mb-4">
              Try adjusting your search criteria or filters
            </p>
            <button
              onClick={() => {
                setSearchTerm('')
                setSelectedSpecialty('')
                setSelectedInsurance('')
              }}
              className="btn-primary"
            >
              Clear Filters
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default SpecialistSearch 