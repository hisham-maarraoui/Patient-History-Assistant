import React, { createContext, useContext, useReducer, useEffect } from 'react'

const AppContext = createContext()

const initialState = {
  currentUser: {
    id: 'D001',
    name: 'Dr. Sarah Johnson',
    role: 'Internal Medicine Physician',
    department: 'Internal Medicine',
    email: 'sarah.johnson@hospital.com',
    phone: '+1 (555) 123-4567',
    shift: 'day', // day, night, weekend
    isOnCall: true,
    specialization: 'Internal Medicine',
    experience: '8 years',
    licenseNumber: 'MD123456',
    certifications: ['Board Certified Internal Medicine', 'ACLS', 'BLS'],
    availability: {
      monday: { start: '07:00', end: '19:00' },
      tuesday: { start: '07:00', end: '19:00' },
      wednesday: { start: '07:00', end: '19:00' },
      thursday: { start: '07:00', end: '19:00' },
      friday: { start: '07:00', end: '19:00' },
      saturday: { start: '08:00', end: '16:00' },
      sunday: { start: '08:00', end: '16:00' }
    }
  },
  patients: [
    {
      id: 'P001',
      name: 'Michael Chen',
      age: 45,
      gender: 'Male',
      room: '301A',
      status: 'admitted', // admitted, discharged, transferred, waiting
      assignedDoctors: ['D001', 'D003'],
      primaryDoctor: 'D001',
      admissionDate: '2024-02-10',
      diagnosis: 'Hypertension, Type 2 Diabetes',
      medications: ['Lisinopril 10mg', 'Metformin 500mg'],
      allergies: ['Penicillin'],
      vitalSigns: {
        bloodPressure: '140/90',
        heartRate: 72,
        temperature: 98.6,
        oxygenSaturation: 98,
        respiratoryRate: 16,
        weight: 180,
        height: 70
      },
      lastUpdated: '2024-02-15T10:30:00Z',
      notes: 'Patient responding well to treatment. Monitor blood sugar levels.',
      nextReview: '2024-02-16T08:00:00Z',
      dischargeDate: null,
      insurance: 'Blue Cross Blue Shield',
      emergencyContact: {
        name: 'Lisa Chen',
        relationship: 'Spouse',
        phone: '+1 (555) 111-2222'
      }
    },
    {
      id: 'P002',
      name: 'Emily Rodriguez',
      age: 32,
      gender: 'Female',
      room: '302B',
      status: 'admitted',
      assignedDoctors: ['D001', 'D002'],
      primaryDoctor: 'D002',
      admissionDate: '2024-02-12',
      diagnosis: 'Pneumonia',
      medications: ['Azithromycin 500mg', 'Albuterol inhaler'],
      allergies: [],
      vitalSigns: {
        bloodPressure: '120/80',
        heartRate: 88,
        temperature: 99.2,
        oxygenSaturation: 95,
        respiratoryRate: 22,
        weight: 140,
        height: 65
      },
      lastUpdated: '2024-02-15T11:15:00Z',
      notes: 'Chest X-ray shows improvement. Continue antibiotics.',
      nextReview: '2024-02-16T10:00:00Z',
      dischargeDate: null,
      insurance: 'Aetna',
      emergencyContact: {
        name: 'Carlos Rodriguez',
        relationship: 'Father',
        phone: '+1 (555) 222-3333'
      }
    },
    {
      id: 'P003',
      name: 'James Wilson',
      age: 58,
      gender: 'Male',
      room: '303A',
      status: 'waiting',
      assignedDoctors: ['D001'],
      primaryDoctor: 'D001',
      admissionDate: '2024-02-15',
      diagnosis: 'Chest Pain - Under Evaluation',
      medications: ['Aspirin 81mg'],
      allergies: ['Sulfa drugs'],
      vitalSigns: {
        bloodPressure: '135/85',
        heartRate: 76,
        temperature: 98.4,
        oxygenSaturation: 99,
        respiratoryRate: 18,
        weight: 195,
        height: 72
      },
      lastUpdated: '2024-02-15T09:45:00Z',
      notes: 'ECG normal. Awaiting cardiology consult.',
      nextReview: '2024-02-16T09:00:00Z',
      dischargeDate: null,
      insurance: 'Medicare',
      emergencyContact: {
        name: 'Mary Wilson',
        relationship: 'Wife',
        phone: '+1 (555) 333-4444'
      }
    },
    {
      id: 'P004',
      name: 'Patricia Martinez',
      age: 67,
      gender: 'Female',
      room: '304A',
      status: 'admitted',
      assignedDoctors: ['D003'],
      primaryDoctor: 'D003',
      admissionDate: '2024-02-14',
      diagnosis: 'Congestive Heart Failure',
      medications: ['Furosemide 40mg', 'Lisinopril 5mg', 'Metoprolol 25mg'],
      allergies: ['Iodine'],
      vitalSigns: {
        bloodPressure: '110/70',
        heartRate: 82,
        temperature: 98.8,
        oxygenSaturation: 92,
        respiratoryRate: 20,
        weight: 165,
        height: 64
      },
      lastUpdated: '2024-02-15T14:20:00Z',
      notes: 'Patient stable. Continue diuretics and monitor fluid status.',
      nextReview: '2024-02-16T11:00:00Z',
      dischargeDate: null,
      insurance: 'Medicare',
      emergencyContact: {
        name: 'Roberto Martinez',
        relationship: 'Son',
        phone: '+1 (555) 444-5555'
      }
    }
  ],
  doctors: [
    {
      id: 'D001',
      name: 'Dr. Sarah Johnson',
      role: 'Internal Medicine Physician',
      department: 'Internal Medicine',
      shift: 'day',
      isOnCall: true,
      specialization: 'Internal Medicine',
      experience: '8 years',
      currentPatients: ['P001', 'P003'],
      maxPatients: 8,
      email: 'sarah.johnson@hospital.com',
      phone: '+1 (555) 123-4567',
      licenseNumber: 'MD123456',
      certifications: ['Board Certified Internal Medicine', 'ACLS', 'BLS'],
      availability: {
        monday: { start: '07:00', end: '19:00' },
        tuesday: { start: '07:00', end: '19:00' },
        wednesday: { start: '07:00', end: '19:00' },
        thursday: { start: '07:00', end: '19:00' },
        friday: { start: '07:00', end: '19:00' },
        saturday: { start: '08:00', end: '16:00' },
        sunday: { start: '08:00', end: '16:00' }
      }
    },
    {
      id: 'D002',
      name: 'Dr. Michael Chen',
      role: 'Internal Medicine Physician',
      department: 'Internal Medicine',
      shift: 'night',
      isOnCall: false,
      specialization: 'Internal Medicine',
      experience: '12 years',
      currentPatients: ['P002'],
      maxPatients: 6,
      email: 'michael.chen@hospital.com',
      phone: '+1 (555) 234-5678',
      licenseNumber: 'MD234567',
      certifications: ['Board Certified Internal Medicine', 'ACLS', 'BLS', 'PALS'],
      availability: {
        monday: { start: '19:00', end: '07:00' },
        tuesday: { start: '19:00', end: '07:00' },
        wednesday: { start: '19:00', end: '07:00' },
        thursday: { start: '19:00', end: '07:00' },
        friday: { start: '19:00', end: '07:00' },
        saturday: { start: '19:00', end: '07:00' },
        sunday: { start: '19:00', end: '07:00' }
      }
    },
    {
      id: 'D003',
      name: 'Dr. Emily Rodriguez',
      role: 'Internal Medicine Physician',
      department: 'Internal Medicine',
      shift: 'day',
      isOnCall: false,
      specialization: 'Internal Medicine',
      experience: '5 years',
      currentPatients: ['P001', 'P004'],
      maxPatients: 7,
      email: 'emily.rodriguez@hospital.com',
      phone: '+1 (555) 345-6789',
      licenseNumber: 'MD345678',
      certifications: ['Board Certified Internal Medicine', 'ACLS', 'BLS'],
      availability: {
        monday: { start: '07:00', end: '19:00' },
        tuesday: { start: '07:00', end: '19:00' },
        wednesday: { start: '07:00', end: '19:00' },
        thursday: { start: '07:00', end: '19:00' },
        friday: { start: '07:00', end: '19:00' },
        saturday: { start: '08:00', end: '16:00' },
        sunday: { start: '08:00', end: '16:00' }
      }
    },
    {
      id: 'D004',
      name: 'Dr. David Thompson',
      role: 'Internal Medicine Physician',
      department: 'Internal Medicine',
      shift: 'weekend',
      isOnCall: true,
      specialization: 'Internal Medicine',
      experience: '15 years',
      currentPatients: [],
      maxPatients: 5,
      email: 'david.thompson@hospital.com',
      phone: '+1 (555) 456-7890',
      licenseNumber: 'MD456789',
      certifications: ['Board Certified Internal Medicine', 'ACLS', 'BLS', 'PALS'],
      availability: {
        monday: { start: '08:00', end: '16:00' },
        tuesday: { start: '08:00', end: '16:00' },
        wednesday: { start: '08:00', end: '16:00' },
        thursday: { start: '08:00', end: '16:00' },
        friday: { start: '08:00', end: '16:00' },
        saturday: { start: '08:00', end: '20:00' },
        sunday: { start: '08:00', end: '20:00' }
      }
    }
  ],
  rooms: [
    { id: '301A', status: 'occupied', patientId: 'P001', floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '301B', status: 'available', patientId: null, floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '302A', status: 'available', patientId: null, floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '302B', status: 'occupied', patientId: 'P002', floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '303A', status: 'occupied', patientId: 'P003', floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '303B', status: 'maintenance', patientId: null, floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '304A', status: 'occupied', patientId: 'P004', floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '304B', status: 'available', patientId: null, floor: 3, wing: 'A', type: 'private', equipment: ['bed', 'monitor', 'oxygen'] },
    { id: '305A', status: 'available', patientId: null, floor: 3, wing: 'A', type: 'semi-private', equipment: ['bed', 'monitor'] },
    { id: '305B', status: 'available', patientId: null, floor: 3, wing: 'A', type: 'semi-private', equipment: ['bed', 'monitor'] }
  ],
  shifts: [
    {
      id: 'S001',
      doctorId: 'D001',
      type: 'day',
      startTime: '07:00',
      endTime: '19:00',
      date: '2024-02-15',
      status: 'active',
      location: 'Internal Medicine Ward',
      notes: 'Regular day shift'
    },
    {
      id: 'S002',
      doctorId: 'D002',
      type: 'night',
      startTime: '19:00',
      endTime: '07:00',
      date: '2024-02-15',
      status: 'scheduled',
      location: 'Internal Medicine Ward',
      notes: 'Night shift coverage'
    },
    {
      id: 'S003',
      doctorId: 'D003',
      type: 'day',
      startTime: '07:00',
      endTime: '19:00',
      date: '2024-02-15',
      status: 'active',
      location: 'Internal Medicine Ward',
      notes: 'Regular day shift'
    },
    {
      id: 'S004',
      doctorId: 'D004',
      type: 'weekend',
      startTime: '08:00',
      endTime: '20:00',
      date: '2024-02-17',
      status: 'scheduled',
      location: 'Internal Medicine Ward',
      notes: 'Weekend coverage'
    }
  ],
  alerts: [
    {
      id: 'A001',
      type: 'patient',
      title: 'Elevated Blood Pressure',
      message: 'Patient P001 - Blood pressure elevated (160/100)',
      priority: 'high',
      timestamp: '2024-02-15T10:30:00Z',
      patientId: 'P001',
      doctorId: 'D001',
      status: 'active',
      category: 'vital_signs'
    },
    {
      id: 'A002',
      type: 'room',
      title: 'Room Maintenance Complete',
      message: 'Room 303B maintenance completed - ready for patient',
      priority: 'medium',
      timestamp: '2024-02-15T09:15:00Z',
      roomId: '303B',
      status: 'resolved',
      category: 'maintenance'
    },
    {
      id: 'A003',
      type: 'shift',
      title: 'Shift Starting Soon',
      message: 'Dr. Chen starting night shift in 30 minutes',
      priority: 'low',
      timestamp: '2024-02-15T18:30:00Z',
      doctorId: 'D002',
      status: 'active',
      category: 'schedule'
    },
    {
      id: 'A004',
      type: 'patient',
      title: 'Medication Due',
      message: 'Patient P002 - Next dose of Azithromycin due in 2 hours',
      priority: 'medium',
      timestamp: '2024-02-15T12:00:00Z',
      patientId: 'P002',
      doctorId: 'D002',
      status: 'active',
      category: 'medication'
    }
  ],
  medications: [
    {
      id: 'M001',
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'once daily',
      route: 'oral',
      category: 'ACE inhibitor',
      sideEffects: ['dizziness', 'dry cough', 'hyperkalemia'],
      interactions: ['NSAIDs', 'lithium', 'diuretics']
    },
    {
      id: 'M002',
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'twice daily',
      route: 'oral',
      category: 'biguanide',
      sideEffects: ['nausea', 'diarrhea', 'lactic acidosis'],
      interactions: ['alcohol', 'furosemide', 'cimetidine']
    },
    {
      id: 'M003',
      name: 'Azithromycin',
      dosage: '500mg',
      frequency: 'once daily',
      route: 'oral',
      category: 'macrolide antibiotic',
      sideEffects: ['nausea', 'diarrhea', 'QT prolongation'],
      interactions: ['warfarin', 'digoxin', 'antacids']
    }
  ]
}

const appReducer = (state, action) => {
  switch (action.type) {
    case 'UPDATE_CURRENT_USER':
      return {
        ...state,
        currentUser: { ...state.currentUser, ...action.payload }
      }
    
    case 'ADD_PATIENT':
      return {
        ...state,
        patients: [...state.patients, { ...action.payload, id: `P${String(state.patients.length + 1).padStart(3, '0')}` }]
      }
    
    case 'UPDATE_PATIENT':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.id ? { ...patient, ...action.payload, lastUpdated: new Date().toISOString() } : patient
        )
      }
    
    case 'DISCHARGE_PATIENT':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                status: 'discharged', 
                dischargeDate: new Date().toISOString(),
                lastUpdated: new Date().toISOString()
              }
            : patient
        ),
        rooms: state.rooms.map(room => 
          room.patientId === action.payload.patientId 
            ? { ...room, status: 'available', patientId: null }
            : room
        )
      }
    
    case 'ASSIGN_PATIENT_TO_DOCTOR':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                assignedDoctors: [...patient.assignedDoctors, action.payload.doctorId],
                primaryDoctor: action.payload.isPrimary ? action.payload.doctorId : patient.primaryDoctor,
                lastUpdated: new Date().toISOString()
              }
            : patient
        ),
        doctors: state.doctors.map(doctor =>
          doctor.id === action.payload.doctorId
            ? { ...doctor, currentPatients: [...doctor.currentPatients, action.payload.patientId] }
            : doctor
        )
      }
    
    case 'REMOVE_PATIENT_FROM_DOCTOR':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                assignedDoctors: patient.assignedDoctors.filter(id => id !== action.payload.doctorId),
                lastUpdated: new Date().toISOString()
              }
            : patient
        ),
        doctors: state.doctors.map(doctor =>
          doctor.id === action.payload.doctorId
            ? { ...doctor, currentPatients: doctor.currentPatients.filter(id => id !== action.payload.patientId) }
            : doctor
        )
      }
    
    case 'UPDATE_PATIENT_VITALS':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                vitalSigns: { ...patient.vitalSigns, ...action.payload.vitalSigns },
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'UPDATE_ROOM_STATUS':
      return {
        ...state,
        rooms: state.rooms.map(room => 
          room.id === action.payload.roomId 
            ? { ...room, ...action.payload }
            : room
        )
      }
    
    case 'ASSIGN_PATIENT_TO_ROOM':
      return {
        ...state,
        rooms: state.rooms.map(room => 
          room.id === action.payload.roomId 
            ? { ...room, status: 'occupied', patientId: action.payload.patientId }
            : room
        ),
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { ...patient, room: action.payload.roomId, lastUpdated: new Date().toISOString() }
            : patient
        )
      }
    
    case 'UPDATE_SHIFT':
      return {
        ...state,
        shifts: state.shifts.map(shift => 
          shift.id === action.payload.id ? { ...shift, ...action.payload } : shift
        )
      }
    
    case 'ADD_SHIFT':
      return {
        ...state,
        shifts: [...state.shifts, { ...action.payload, id: `S${String(state.shifts.length + 1).padStart(3, '0')}` }]
      }
    
    case 'UPDATE_DOCTOR':
      return {
        ...state,
        doctors: state.doctors.map(doctor => 
          doctor.id === action.payload.id ? { ...doctor, ...action.payload } : doctor
        )
      }
    
    case 'ADD_ALERT':
      return {
        ...state,
        alerts: [{ ...action.payload, id: `A${String(state.alerts.length + 1).padStart(3, '0')}`, timestamp: new Date().toISOString() }, ...state.alerts]
      }
    
    case 'UPDATE_ALERT':
      return {
        ...state,
        alerts: state.alerts.map(alert => 
          alert.id === action.payload.id ? { ...alert, ...action.payload } : alert
        )
      }
    
    case 'RESOLVE_ALERT':
      return {
        ...state,
        alerts: state.alerts.map(alert => 
          alert.id === action.payload.alertId 
            ? { ...alert, status: 'resolved', resolvedAt: new Date().toISOString() }
            : alert
        )
      }
    
    case 'ADD_MEDICATION':
      return {
        ...state,
        medications: [...state.medications, { ...action.payload, id: `M${String(state.medications.length + 1).padStart(3, '0')}` }]
      }
    
    case 'UPDATE_MEDICATION':
      return {
        ...state,
        medications: state.medications.map(med => 
          med.id === action.payload.id ? { ...med, ...action.payload } : med
        )
      }
    
    case 'ADD_PATIENT_MEDICATION':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                medications: [...patient.medications, action.payload.medication],
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'REMOVE_PATIENT_MEDICATION':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                medications: patient.medications.filter(med => med !== action.payload.medication),
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'UPDATE_PATIENT_NOTES':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                notes: action.payload.notes,
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'SCHEDULE_PATIENT_REVIEW':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                nextReview: action.payload.reviewTime,
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'UPDATE_DOCTOR_AVAILABILITY':
      return {
        ...state,
        doctors: state.doctors.map(doctor => 
          doctor.id === action.payload.doctorId 
            ? { ...doctor, availability: { ...doctor.availability, ...action.payload.availability } }
            : doctor
        )
      }
    
    case 'SET_DOCTOR_ON_CALL':
      return {
        ...state,
        doctors: state.doctors.map(doctor => 
          doctor.id === action.payload.doctorId 
            ? { ...doctor, isOnCall: action.payload.isOnCall }
            : doctor
        )
      }
    
    case 'ADD_PATIENT_ALLERGY':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                allergies: [...patient.allergies, action.payload.allergy],
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'REMOVE_PATIENT_ALLERGY':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                allergies: patient.allergies.filter(allergy => allergy !== action.payload.allergy),
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    case 'UPDATE_EMERGENCY_CONTACT':
      return {
        ...state,
        patients: state.patients.map(patient => 
          patient.id === action.payload.patientId 
            ? { 
                ...patient, 
                emergencyContact: { ...patient.emergencyContact, ...action.payload.contact },
                lastUpdated: new Date().toISOString()
              }
            : patient
        )
      }
    
    // Restore actions for localStorage
    case 'RESTORE_PATIENTS':
      return {
        ...state,
        patients: action.payload
      }
    
    case 'RESTORE_ROOMS':
      return {
        ...state,
        rooms: action.payload
      }
    
    case 'RESTORE_SHIFTS':
      return {
        ...state,
        shifts: action.payload
      }
    
    case 'RESTORE_ALERTS':
      return {
        ...state,
        alerts: action.payload
      }
    
    case 'RESTORE_MEDICATIONS':
      return {
        ...state,
        medications: action.payload
      }
    
    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedState = localStorage.getItem('healthcareProviderState')
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState)
        // Only restore non-sensitive data
        const { patients, rooms, shifts, alerts, medications } = parsedState
        if (patients) dispatch({ type: 'RESTORE_PATIENTS', payload: patients })
        if (rooms) dispatch({ type: 'RESTORE_ROOMS', payload: rooms })
        if (shifts) dispatch({ type: 'RESTORE_SHIFTS', payload: shifts })
        if (alerts) dispatch({ type: 'RESTORE_ALERTS', payload: alerts })
        if (medications) dispatch({ type: 'RESTORE_MEDICATIONS', payload: medications })
      } catch (error) {
        console.error('Error loading saved state:', error)
      }
    }
  }, [])

  // Save state to localStorage on changes (excluding sensitive data)
  useEffect(() => {
    const stateToSave = {
      patients: state.patients,
      rooms: state.rooms,
      shifts: state.shifts,
      alerts: state.alerts,
      medications: state.medications
    }
    localStorage.setItem('healthcareProviderState', JSON.stringify(stateToSave))
  }, [state.patients, state.rooms, state.shifts, state.alerts, state.medications])

  const value = {
    ...state,
    dispatch,
    
    // Patient Management
    updateCurrentUser: (userData) => dispatch({ type: 'UPDATE_CURRENT_USER', payload: userData }),
    addPatient: (patient) => dispatch({ type: 'ADD_PATIENT', payload: patient }),
    updatePatient: (patient) => dispatch({ type: 'UPDATE_PATIENT', payload: patient }),
    dischargePatient: (patientId) => dispatch({ type: 'DISCHARGE_PATIENT', payload: { patientId } }),
    assignPatientToDoctor: (patientId, doctorId, isPrimary = false) => 
      dispatch({ type: 'ASSIGN_PATIENT_TO_DOCTOR', payload: { patientId, doctorId, isPrimary } }),
    removePatientFromDoctor: (patientId, doctorId) => 
      dispatch({ type: 'REMOVE_PATIENT_FROM_DOCTOR', payload: { patientId, doctorId } }),
    updatePatientVitals: (patientId, vitalSigns) => 
      dispatch({ type: 'UPDATE_PATIENT_VITALS', payload: { patientId, vitalSigns } }),
    updatePatientNotes: (patientId, notes) => 
      dispatch({ type: 'UPDATE_PATIENT_NOTES', payload: { patientId, notes } }),
    schedulePatientReview: (patientId, reviewTime) => 
      dispatch({ type: 'SCHEDULE_PATIENT_REVIEW', payload: { patientId, reviewTime } }),
    addPatientAllergy: (patientId, allergy) => 
      dispatch({ type: 'ADD_PATIENT_ALLERGY', payload: { patientId, allergy } }),
    removePatientAllergy: (patientId, allergy) => 
      dispatch({ type: 'REMOVE_PATIENT_ALLERGY', payload: { patientId, allergy } }),
    updateEmergencyContact: (patientId, contact) => 
      dispatch({ type: 'UPDATE_EMERGENCY_CONTACT', payload: { patientId, contact } }),
    
    // Room Management
    updateRoomStatus: (roomId, status, patientId = null) => 
      dispatch({ type: 'UPDATE_ROOM_STATUS', payload: { roomId, status, patientId } }),
    assignPatientToRoom: (patientId, roomId) => 
      dispatch({ type: 'ASSIGN_PATIENT_TO_ROOM', payload: { patientId, roomId } }),
    
    // Shift Management
    updateShift: (shift) => dispatch({ type: 'UPDATE_SHIFT', payload: shift }),
    addShift: (shift) => dispatch({ type: 'ADD_SHIFT', payload: shift }),
    
    // Doctor Management
    updateDoctor: (doctor) => dispatch({ type: 'UPDATE_DOCTOR', payload: doctor }),
    updateDoctorAvailability: (doctorId, availability) => 
      dispatch({ type: 'UPDATE_DOCTOR_AVAILABILITY', payload: { doctorId, availability } }),
    setDoctorOnCall: (doctorId, isOnCall) => 
      dispatch({ type: 'SET_DOCTOR_ON_CALL', payload: { doctorId, isOnCall } }),
    
    // Alert Management
    addAlert: (alert) => dispatch({ type: 'ADD_ALERT', payload: alert }),
    updateAlert: (alert) => dispatch({ type: 'UPDATE_ALERT', payload: alert }),
    resolveAlert: (alertId) => dispatch({ type: 'RESOLVE_ALERT', payload: { alertId } }),
    
    // Medication Management
    addMedication: (medication) => dispatch({ type: 'ADD_MEDICATION', payload: medication }),
    updateMedication: (medication) => dispatch({ type: 'UPDATE_MEDICATION', payload: medication }),
    addPatientMedication: (patientId, medication) => 
      dispatch({ type: 'ADD_PATIENT_MEDICATION', payload: { patientId, medication } }),
    removePatientMedication: (patientId, medication) => 
      dispatch({ type: 'REMOVE_PATIENT_MEDICATION', payload: { patientId, medication } }),
    
    // Utility Functions
    getPatientById: (patientId) => state.patients.find(p => p.id === patientId),
    getDoctorById: (doctorId) => state.doctors.find(d => d.id === doctorId),
    getRoomById: (roomId) => state.rooms.find(r => r.id === roomId),
    getShiftById: (shiftId) => state.shifts.find(s => s.id === shiftId),
    getAlertsByPatient: (patientId) => state.alerts.filter(a => a.patientId === patientId),
    getAlertsByDoctor: (doctorId) => state.alerts.filter(a => a.doctorId === doctorId),
    getPatientsByDoctor: (doctorId) => state.patients.filter(p => p.assignedDoctors.includes(doctorId)),
    getAvailableRooms: () => state.rooms.filter(r => r.status === 'available'),
    getActiveAlerts: () => state.alerts.filter(a => a.status === 'active'),
    getHighPriorityAlerts: () => state.alerts.filter(a => a.priority === 'high' && a.status === 'active')
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return context
} 