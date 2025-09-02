// Data Synchronization Service
// Handles real-time data synchronization between hospital systems and our application

import { HospitalIntegrationService } from './hospitalIntegration'

class DataSyncService {
    constructor(hospitalSystem = 'EPIC') {
        this.hospitalIntegration = new HospitalIntegrationService(hospitalSystem)
        this.syncInterval = null
        this.lastSync = null
        this.syncStatus = 'idle' // idle, syncing, error
        this.syncCallbacks = []
        this.dataCache = new Map()
    }

    // Initialize data synchronization
    async initialize() {
        try {
            console.log('Initializing data synchronization...')

            // Initialize hospital system connection
            const connected = await this.hospitalIntegration.initialize()
            if (!connected) {
                throw new Error('Failed to connect to hospital system')
            }

            // Perform initial data sync
            await this.performFullSync()

            // Start real-time sync
            this.startRealTimeSync()

            console.log('Data synchronization initialized successfully')
            return true
        } catch (error) {
            console.error('Data synchronization initialization failed:', error)
            this.syncStatus = 'error'
            throw error
        }
    }

    // Perform full data synchronization
    async performFullSync() {
        try {
            this.syncStatus = 'syncing'
            console.log('Starting full data synchronization...')

            const startTime = Date.now()

            // Sync all data types
            const syncPromises = [
                this.syncPatients(),
                this.syncPractitioners(),
                this.syncEncounters(),
                this.syncObservations(),
                this.syncMedications()
            ]

            await Promise.all(syncPromises)

            this.lastSync = new Date()
            this.syncStatus = 'idle'

            const duration = Date.now() - startTime
            console.log(`Full data synchronization completed in ${duration}ms`)

            // Notify callbacks
            this.notifySyncCallbacks('full', { duration, timestamp: this.lastSync })

        } catch (error) {
            console.error('Full data synchronization failed:', error)
            this.syncStatus = 'error'
            this.notifySyncCallbacks('error', { error: error.message })
            throw error
        }
    }

    // Sync patients data
    async syncPatients() {
        try {
            console.log('Syncing patients data...')

            const patients = await this.hospitalIntegration.fetchPatients({
                department: 'Internal Medicine',
                status: 'active'
            })

            // Update cache
            this.dataCache.set('patients', {
                data: patients,
                timestamp: new Date(),
                count: patients.length
            })

            console.log(`Synced ${patients.length} patients`)
            return patients
        } catch (error) {
            console.error('Patient sync failed:', error)
            throw error
        }
    }

    // Sync practitioners data
    async syncPractitioners() {
        try {
            console.log('Syncing practitioners data...')

            const practitioners = await this.hospitalIntegration.fetchPractitioners({
                department: 'Internal Medicine',
                active: true
            })

            // Update cache
            this.dataCache.set('practitioners', {
                data: practitioners,
                timestamp: new Date(),
                count: practitioners.length
            })

            console.log(`Synced ${practitioners.length} practitioners`)
            return practitioners
        } catch (error) {
            console.error('Practitioner sync failed:', error)
            throw error
        }
    }

    // Sync encounters data
    async syncEncounters() {
        try {
            console.log('Syncing encounters data...')

            // Get all active patients first
            const patients = this.dataCache.get('patients')?.data || []
            const encounterPromises = patients.map(patient =>
                this.hospitalIntegration.fetchEncounters(patient.id)
            )

            const encounterResults = await Promise.all(encounterPromises)
            const encounters = encounterResults.flat()

            // Update cache
            this.dataCache.set('encounters', {
                data: encounters,
                timestamp: new Date(),
                count: encounters.length
            })

            console.log(`Synced ${encounters.length} encounters`)
            return encounters
        } catch (error) {
            console.error('Encounter sync failed:', error)
            throw error
        }
    }

    // Sync observations (vital signs, lab results)
    async syncObservations() {
        try {
            console.log('Syncing observations data...')

            const patients = this.dataCache.get('patients')?.data || []
            const observationPromises = patients.map(patient =>
                this.hospitalIntegration.fetchObservations(patient.id)
            )

            const observationResults = await Promise.all(observationPromises)
            const observations = observationResults.flat()

            // Update cache
            this.dataCache.set('observations', {
                data: observations,
                timestamp: new Date(),
                count: observations.length
            })

            console.log(`Synced ${observations.length} observations`)
            return observations
        } catch (error) {
            console.error('Observation sync failed:', error)
            throw error
        }
    }

    // Sync medications data
    async syncMedications() {
        try {
            console.log('Syncing medications data...')

            const patients = this.dataCache.get('patients')?.data || []
            const medicationPromises = patients.map(patient =>
                this.hospitalIntegration.fetchMedications(patient.id)
            )

            const medicationResults = await Promise.all(medicationPromises)
            const medications = medicationResults.flat()

            // Update cache
            this.dataCache.set('medications', {
                data: medications,
                timestamp: new Date(),
                count: medications.length
            })

            console.log(`Synced ${medications.length} medications`)
            return medications
        } catch (error) {
            console.error('Medication sync failed:', error)
            throw error
        }
    }

    // Start real-time synchronization
    startRealTimeSync(intervalMs = 30000) { // Default: 30 seconds
        if (this.syncInterval) {
            clearInterval(this.syncInterval)
        }

        this.syncInterval = setInterval(async () => {
            try {
                await this.performIncrementalSync()
            } catch (error) {
                console.error('Incremental sync failed:', error)
            }
        }, intervalMs)

        console.log(`Real-time sync started with ${intervalMs}ms interval`)
    }

    // Perform incremental synchronization
    async performIncrementalSync() {
        try {
            this.syncStatus = 'syncing'
            console.log('Starting incremental sync...')

            const startTime = Date.now()

            // Only sync data that has changed since last sync
            const lastSyncTime = this.lastSync || new Date(0)

            // Sync recent changes
            const syncPromises = [
                this.syncRecentPatients(lastSyncTime),
                this.syncRecentObservations(lastSyncTime),
                this.syncRecentEncounters(lastSyncTime)
            ]

            await Promise.all(syncPromises)

            this.lastSync = new Date()
            this.syncStatus = 'idle'

            const duration = Date.now() - startTime
            console.log(`Incremental sync completed in ${duration}ms`)

            // Notify callbacks
            this.notifySyncCallbacks('incremental', { duration, timestamp: this.lastSync })

        } catch (error) {
            console.error('Incremental sync failed:', error)
            this.syncStatus = 'error'
            this.notifySyncCallbacks('error', { error: error.message })
        }
    }

    // Sync recent patients
    async syncRecentPatients(since) {
        try {
            const patients = await this.hospitalIntegration.fetchPatients({
                department: 'Internal Medicine',
                status: 'active',
                updatedSince: since.toISOString()
            })

            if (patients.length > 0) {
                // Update existing patients in cache
                const existingPatients = this.dataCache.get('patients')?.data || []
                const updatedPatients = this.mergePatientData(existingPatients, patients)

                this.dataCache.set('patients', {
                    data: updatedPatients,
                    timestamp: new Date(),
                    count: updatedPatients.length
                })

                console.log(`Updated ${patients.length} patients`)
            }

            return patients
        } catch (error) {
            console.error('Recent patient sync failed:', error)
            throw error
        }
    }

    // Sync recent observations
    async syncRecentObservations(since) {
        try {
            const patients = this.dataCache.get('patients')?.data || []
            const observationPromises = patients.map(patient =>
                this.hospitalIntegration.fetchObservations(patient.id, {
                    date: `gt${since.toISOString()}`
                })
            )

            const observationResults = await Promise.all(observationPromises)
            const newObservations = observationResults.flat()

            if (newObservations.length > 0) {
                // Update observations in cache
                const existingObservations = this.dataCache.get('observations')?.data || []
                const updatedObservations = [...existingObservations, ...newObservations]

                this.dataCache.set('observations', {
                    data: updatedObservations,
                    timestamp: new Date(),
                    count: updatedObservations.length
                })

                console.log(`Updated ${newObservations.length} observations`)
            }

            return newObservations
        } catch (error) {
            console.error('Recent observation sync failed:', error)
            throw error
        }
    }

    // Sync recent encounters
    async syncRecentEncounters(since) {
        try {
            const patients = this.dataCache.get('patients')?.data || []
            const encounterPromises = patients.map(patient =>
                this.hospitalIntegration.fetchEncounters(patient.id, {
                    date: `gt${since.toISOString()}`
                })
            )

            const encounterResults = await Promise.all(encounterPromises)
            const newEncounters = encounterResults.flat()

            if (newEncounters.length > 0) {
                // Update encounters in cache
                const existingEncounters = this.dataCache.get('encounters')?.data || []
                const updatedEncounters = [...existingEncounters, ...newEncounters]

                this.dataCache.set('encounters', {
                    data: updatedEncounters,
                    timestamp: new Date(),
                    count: updatedEncounters.length
                })

                console.log(`Updated ${newEncounters.length} encounters`)
            }

            return newEncounters
        } catch (error) {
            console.error('Recent encounter sync failed:', error)
            throw error
        }
    }

    // Merge patient data (update existing, add new)
    mergePatientData(existingPatients, newPatients) {
        const patientMap = new Map()

        // Add existing patients to map
        existingPatients.forEach(patient => {
            patientMap.set(patient.id, patient)
        })

        // Update/add new patients
        newPatients.forEach(patient => {
            patientMap.set(patient.id, patient)
        })

        return Array.from(patientMap.values())
    }

    // Get cached data
    getCachedData(dataType) {
        return this.dataCache.get(dataType)
    }

    // Get all cached data
    getAllCachedData() {
        const result = {}
        for (const [key, value] of this.dataCache) {
            result[key] = value
        }
        return result
    }

    // Clear cache
    clearCache() {
        this.dataCache.clear()
        console.log('Data cache cleared')
    }

    // Add sync callback
    onSync(callback) {
        this.syncCallbacks.push(callback)
    }

    // Remove sync callback
    removeSyncCallback(callback) {
        const index = this.syncCallbacks.indexOf(callback)
        if (index > -1) {
            this.syncCallbacks.splice(index, 1)
        }
    }

    // Notify sync callbacks
    notifySyncCallbacks(type, data) {
        this.syncCallbacks.forEach(callback => {
            try {
                callback(type, data)
            } catch (error) {
                console.error('Sync callback error:', error)
            }
        })
    }

    // Get sync status
    getSyncStatus() {
        return {
            status: this.syncStatus,
            lastSync: this.lastSync,
            cacheSize: this.dataCache.size,
            cacheInfo: Object.fromEntries(
                Array.from(this.dataCache.entries()).map(([key, value]) => [
                    key,
                    { count: value.count, timestamp: value.timestamp }
                ])
            )
        }
    }

    // Stop real-time sync
    stopRealTimeSync() {
        if (this.syncInterval) {
            clearInterval(this.syncInterval)
            this.syncInterval = null
            console.log('Real-time sync stopped')
        }
    }

    // Disconnect from hospital system
    disconnect() {
        this.stopRealTimeSync()
        this.clearCache()
        this.syncStatus = 'disconnected'
        console.log('Disconnected from hospital system')
    }
}

export default DataSyncService 