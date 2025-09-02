// Hospital System Integration Service
// This service handles connections to various hospital systems and data sources

import axios from 'axios'

// Configuration for different hospital system types
const HOSPITAL_SYSTEMS = {
    EPIC: {
        name: 'Epic EHR',
        baseUrl: process.env.REACT_APP_EPIC_BASE_URL,
        authType: 'OAuth2',
        apiVersion: 'v1',
        endpoints: {
            patients: '/api/patients',
            encounters: '/api/encounters',
            observations: '/api/observations',
            medications: '/api/medications',
            practitioners: '/api/practitioners'
        }
    },
    CERNER: {
        name: 'Cerner EHR',
        baseUrl: process.env.REACT_APP_CERNER_BASE_URL,
        authType: 'OAuth2',
        apiVersion: 'v1',
        endpoints: {
            patients: '/api/patients',
            encounters: '/api/encounters',
            observations: '/api/observations',
            medications: '/api/medications',
            practitioners: '/api/practitioners'
        }
    },
    CUSTOM: {
        name: 'Custom Hospital System',
        baseUrl: process.env.REACT_APP_CUSTOM_BASE_URL,
        authType: 'API_KEY',
        apiVersion: 'v1',
        endpoints: {
            patients: '/patients',
            encounters: '/encounters',
            observations: '/observations',
            medications: '/medications',
            practitioners: '/practitioners'
        }
    }
}

// Authentication handlers for different systems
class AuthenticationService {
    constructor(systemType) {
        this.system = HOSPITAL_SYSTEMS[systemType]
        this.token = null
        this.tokenExpiry = null
    }

    async authenticate() {
        switch (this.system.authType) {
            case 'OAuth2':
                return await this.authenticateOAuth2()
            case 'API_KEY':
                return await this.authenticateAPIKey()
            case 'HL7':
                return await this.authenticateHL7()
            default:
                throw new Error(`Unsupported authentication type: ${this.system.authType}`)
        }
    }

    async authenticateOAuth2() {
        try {
            const response = await axios.post(`${this.system.baseUrl}/auth/token`, {
                client_id: process.env.REACT_APP_CLIENT_ID,
                client_secret: process.env.REACT_APP_CLIENT_SECRET,
                grant_type: 'client_credentials',
                scope: 'patient/*.read practitioner/*.read'
            })

            this.token = response.data.access_token
            this.tokenExpiry = Date.now() + (response.data.expires_in * 1000)

            return this.token
        } catch (error) {
            console.error('OAuth2 authentication failed:', error)
            throw error
        }
    }

    async authenticateAPIKey() {
        this.token = process.env.REACT_APP_API_KEY
        return this.token
    }

    async authenticateHL7() {
        // HL7 authentication typically uses certificates
        this.token = process.env.REACT_APP_HL7_CERT_PATH
        return this.token
    }

    isTokenValid() {
        return this.token && (!this.tokenExpiry || Date.now() < this.tokenExpiry)
    }

    getAuthHeaders() {
        if (!this.isTokenValid()) {
            throw new Error('Authentication required')
        }

        switch (this.system.authType) {
            case 'OAuth2':
                return { Authorization: `Bearer ${this.token}` }
            case 'API_KEY':
                return { 'X-API-Key': this.token }
            case 'HL7':
                return { 'X-HL7-Cert': this.token }
            default:
                return {}
        }
    }
}

// Main Hospital Integration Service
class HospitalIntegrationService {
    constructor(systemType = 'EPIC') {
        this.systemType = systemType
        this.auth = new AuthenticationService(systemType)
        this.baseUrl = HOSPITAL_SYSTEMS[systemType].baseUrl
        this.endpoints = HOSPITAL_SYSTEMS[systemType].endpoints
    }

    // Initialize connection to hospital system
    async initialize() {
        try {
            await this.auth.authenticate()
            console.log(`Connected to ${HOSPITAL_SYSTEMS[this.systemType].name}`)
            return true
        } catch (error) {
            console.error('Failed to initialize hospital system connection:', error)
            return false
        }
    }

    // Fetch patients from hospital system
    async fetchPatients(filters = {}) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}${this.endpoints.patients}`, {
                headers: this.auth.getAuthHeaders(),
                params: {
                    department: 'Internal Medicine',
                    status: 'active',
                    ...filters
                }
            })

            return this.transformPatientData(response.data)
        } catch (error) {
            console.error('Failed to fetch patients:', error)
            throw error
        }
    }

    // Fetch patient encounters (visits)
    async fetchEncounters(patientId) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}${this.endpoints.encounters}`, {
                headers: this.auth.getAuthHeaders(),
                params: { patient: patientId }
            })

            return this.transformEncounterData(response.data)
        } catch (error) {
            console.error('Failed to fetch encounters:', error)
            throw error
        }
    }

    // Fetch patient observations (vital signs, lab results)
    async fetchObservations(patientId) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}${this.endpoints.observations}`, {
                headers: this.auth.getAuthHeaders(),
                params: { patient: patientId }
            })

            return this.transformObservationData(response.data)
        } catch (error) {
            console.error('Failed to fetch observations:', error)
            throw error
        }
    }

    // Fetch patient medications
    async fetchMedications(patientId) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}${this.endpoints.medications}`, {
                headers: this.auth.getAuthHeaders(),
                params: { patient: patientId }
            })

            return this.transformMedicationData(response.data)
        } catch (error) {
            console.error('Failed to fetch medications:', error)
            throw error
        }
    }

    // Fetch practitioners (doctors, nurses)
    async fetchPractitioners(filters = {}) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}${this.endpoints.practitioners}`, {
                headers: this.auth.getAuthHeaders(),
                params: {
                    department: 'Internal Medicine',
                    ...filters
                }
            })

            return this.transformPractitionerData(response.data)
        } catch (error) {
            console.error('Failed to fetch practitioners:', error)
            throw error
        }
    }

    // Sync data with hospital system
    async syncData(dataType, data) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const endpoint = this.endpoints[dataType]
            if (!endpoint) {
                throw new Error(`Unknown data type: ${dataType}`)
            }

            const response = await axios.post(`${this.baseUrl}${endpoint}`, data, {
                headers: this.auth.getAuthHeaders()
            })

            return response.data
        } catch (error) {
            console.error(`Failed to sync ${dataType}:`, error)
            throw error
        }
    }

    // Data transformation methods
    transformPatientData(hospitalData) {
        // Transform hospital system data to our app format
        return hospitalData.map(patient => ({
            id: patient.id || patient.patientId,
            name: `${patient.name?.given?.join(' ')} ${patient.name?.family}`,
            age: this.calculateAge(patient.birthDate),
            gender: patient.gender,
            room: patient.room?.identifier || null,
            status: this.mapPatientStatus(patient.status),
            assignedDoctors: patient.careTeam?.map(ct => ct.practitioner?.reference) || [],
            primaryDoctor: patient.primaryCareProvider?.reference,
            admissionDate: patient.admissionDate,
            diagnosis: patient.diagnosis?.map(d => d.text).join(', ') || '',
            medications: patient.medications?.map(m => m.medicationCodeableConcept?.text) || [],
            allergies: patient.allergies?.map(a => a.substance?.text) || [],
            vitalSigns: this.extractVitalSigns(patient.observations),
            lastUpdated: patient.meta?.lastUpdated,
            notes: patient.notes?.map(n => n.text).join('\n') || '',
            insurance: patient.insurance?.map(i => i.coverage?.display).join(', ') || '',
            emergencyContact: this.extractEmergencyContact(patient.contact)
        }))
    }

    transformEncounterData(hospitalData) {
        return hospitalData.map(encounter => ({
            id: encounter.id,
            patientId: encounter.subject?.reference,
            startDate: encounter.period?.start,
            endDate: encounter.period?.end,
            status: encounter.status,
            type: encounter.type?.map(t => t.text).join(', '),
            reason: encounter.reasonCode?.map(r => r.text).join(', '),
            practitioner: encounter.participant?.find(p => p.type?.coding?.[0]?.code === 'ATND')?.individual?.reference
        }))
    }

    transformObservationData(hospitalData) {
        return hospitalData.map(observation => ({
            id: observation.id,
            patientId: observation.subject?.reference,
            code: observation.code?.coding?.[0]?.code,
            display: observation.code?.text,
            value: observation.valueQuantity?.value,
            unit: observation.valueQuantity?.unit,
            date: observation.effectiveDateTime,
            status: observation.status
        }))
    }

    transformMedicationData(hospitalData) {
        return hospitalData.map(medication => ({
            id: medication.id,
            patientId: medication.subject?.reference,
            medication: medication.medicationCodeableConcept?.text,
            dosage: medication.dosage?.[0]?.text,
            frequency: medication.dosage?.[0]?.timing?.repeat?.frequency,
            route: medication.dosage?.[0]?.route?.text,
            status: medication.status,
            prescribedDate: medication.authoredOn
        }))
    }

    transformPractitionerData(hospitalData) {
        return hospitalData.map(practitioner => ({
            id: practitioner.id,
            name: `${practitioner.name?.given?.join(' ')} ${practitioner.name?.family}`,
            role: practitioner.qualification?.[0]?.code?.text || 'Physician',
            department: practitioner.extension?.find(e => e.url === 'department')?.valueString || 'Internal Medicine',
            email: practitioner.telecom?.find(t => t.system === 'email')?.value,
            phone: practitioner.telecom?.find(t => t.system === 'phone')?.value,
            licenseNumber: practitioner.identifier?.find(i => i.type?.coding?.[0]?.code === 'MD')?.value,
            specialization: practitioner.qualification?.map(q => q.code?.text).join(', ')
        }))
    }

    // Helper methods
    calculateAge(birthDate) {
        if (!birthDate) return null
        const today = new Date()
        const birth = new Date(birthDate)
        let age = today.getFullYear() - birth.getFullYear()
        const monthDiff = today.getMonth() - birth.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--
        }
        return age
    }

    mapPatientStatus(hospitalStatus) {
        const statusMap = {
            'active': 'admitted',
            'discharged': 'discharged',
            'planned': 'waiting',
            'cancelled': 'discharged'
        }
        return statusMap[hospitalStatus] || 'admitted'
    }

    extractVitalSigns(observations) {
        if (!observations) return {}

        const vitals = {}
        observations.forEach(obs => {
            const code = obs.code?.coding?.[0]?.code
            const value = obs.valueQuantity?.value

            switch (code) {
                case '85354-9': // Blood pressure
                    vitals.bloodPressure = `${obs.component?.[0]?.valueQuantity?.value}/${obs.component?.[1]?.valueQuantity?.value}`
                    break
                case '8867-4': // Heart rate
                    vitals.heartRate = value
                    break
                case '8310-5': // Temperature
                    vitals.temperature = value
                    break
                case '2708-6': // Oxygen saturation
                    vitals.oxygenSaturation = value
                    break
                case '9279-1': // Respiratory rate
                    vitals.respiratoryRate = value
                    break
                case '29463-7': // Weight
                    vitals.weight = value
                    break
                case '8302-2': // Height
                    vitals.height = value
                    break
            }
        })

        return vitals
    }

    extractEmergencyContact(contacts) {
        if (!contacts || contacts.length === 0) return null

        const emergencyContact = contacts.find(c =>
            c.relationship?.coding?.[0]?.code === 'C' || // Contact
            c.relationship?.coding?.[0]?.code === 'F'    // Family
        )

        if (!emergencyContact) return null

        return {
            name: `${emergencyContact.name?.given?.join(' ')} ${emergencyContact.name?.family}`,
            relationship: emergencyContact.relationship?.text,
            phone: emergencyContact.telecom?.find(t => t.system === 'phone')?.value
        }
    }
}

// HL7 Integration Service
class HL7IntegrationService {
    constructor(hl7Config) {
        this.config = hl7Config
        this.connection = null
    }

    async connect() {
        // Initialize HL7 connection (typically MLLP over TCP)
        try {
            // This would use an HL7 library like node-hl7-complete
            console.log('Connecting to HL7 system...')
            // this.connection = new HL7Connection(this.config)
            return true
        } catch (error) {
            console.error('HL7 connection failed:', error)
            return false
        }
    }

    async sendMessage(message) {
        try {
            // Send HL7 message
            // const response = await this.connection.send(message)
            console.log('HL7 message sent:', message)
            return true
        } catch (error) {
            console.error('HL7 message failed:', error)
            throw error
        }
    }

    async receiveMessage() {
        try {
            // Receive HL7 message
            // const message = await this.connection.receive()
            console.log('HL7 message received')
            return {}
        } catch (error) {
            console.error('HL7 receive failed:', error)
            throw error
        }
    }
}

// FHIR Integration Service
class FHIRIntegrationService {
    constructor(fhirConfig) {
        this.baseUrl = fhirConfig.baseUrl
        this.auth = new AuthenticationService('FHIR')
    }

    async searchResource(resourceType, params = {}) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.get(`${this.baseUrl}/${resourceType}`, {
                headers: this.auth.getAuthHeaders(),
                params
            })

            return response.data
        } catch (error) {
            console.error(`FHIR search failed for ${resourceType}:`, error)
            throw error
        }
    }

    async createResource(resourceType, resource) {
        try {
            if (!this.auth.isTokenValid()) {
                await this.auth.authenticate()
            }

            const response = await axios.post(`${this.baseUrl}/${resourceType}`, resource, {
                headers: {
                    ...this.auth.getAuthHeaders(),
                    'Content-Type': 'application/fhir+json'
                }
            })

            return response.data
        } catch (error) {
            console.error(`FHIR create failed for ${resourceType}:`, error)
            throw error
        }
    }
}

// Export services
export {
    HospitalIntegrationService,
    HL7IntegrationService,
    FHIRIntegrationService,
    AuthenticationService,
    HOSPITAL_SYSTEMS
}

// Default export for easy importing
export default HospitalIntegrationService 