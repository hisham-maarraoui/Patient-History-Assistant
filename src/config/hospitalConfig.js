// Hospital System Configuration
// Centralized configuration for all hospital system integrations

export const HOSPITAL_CONFIG = {
    // Hospital identification
    hospitalId: process.env.REACT_APP_HOSPITAL_ID || 'HOSP_001',
    currentUser: null, // Will be set during authentication

    // Primary hospital system configuration
    PRIMARY_SYSTEM: {
        type: 'EPIC', // EPIC, CERNER, CUSTOM, FHIR, HL7
        name: 'Main Hospital System',
        enabled: true,
        priority: 1
    },

    // Secondary systems (for backup or additional data)
    SECONDARY_SYSTEMS: [
        {
            type: 'CERNER',
            name: 'Legacy System',
            enabled: false,
            priority: 2
        },
        {
            type: 'FHIR',
            name: 'FHIR Server',
            enabled: false,
            priority: 3
        }
    ],

    // AI Configuration for secure patient history summarization
    AI: {
        enabled: true,
        privacyLevel: 'HIPAA_COMPLIANT', // HIPAA_COMPLIANT, LOCAL_ONLY, SECURE_ENDPOINT

        // Local AI model configuration
        localModel: {
            enabled: true,
            type: 'TENSORFLOW_JS', // TENSORFLOW_JS, ONNX, CUSTOM
            modelPath: '/models/medical_summarization_model.json',
            maxInputLength: 4000,
            maxOutputLength: 500,
            confidenceThreshold: 0.7
        },

        // Secure hospital AI endpoint
        secureEndpoint: {
            enabled: true,
            url: process.env.REACT_APP_SECURE_AI_URL || 'https://ai.hospital.internal',
            apiKey: process.env.REACT_APP_SECURE_AI_KEY,
            timeout: 30000,
            retryAttempts: 3,
            encryption: {
                enabled: true,
                algorithm: 'AES-256-GCM'
            }
        },

        // Summarization options
        summarization: {
            defaultMaxLength: 500,
            includeVitals: true,
            includeMedications: true,
            includeAllergies: true,
            includeNotes: true,
            includeLabResults: false,
            includeImaging: false
        }
    },

    // Audit logging configuration
    auditLogEndpoint: process.env.REACT_APP_AUDIT_LOG_URL || 'https://audit.hospital.internal',
    auditLogKey: process.env.REACT_APP_AUDIT_LOG_KEY,

    // System-specific configurations
    SYSTEMS: {
        EPIC: {
            baseUrl: process.env.REACT_APP_EPIC_BASE_URL || 'https://epic.example.com',
            apiVersion: 'v1',
            authType: 'OAuth2',
            timeout: 30000,
            retryAttempts: 3,
            endpoints: {
                patients: '/api/patients',
                encounters: '/api/encounters',
                observations: '/api/observations',
                medications: '/api/medications',
                practitioners: '/api/practitioners',
                appointments: '/api/appointments',
                rooms: '/api/rooms',
                departments: '/api/departments'
            },
            scopes: [
                'patient/*.read',
                'practitioner/*.read',
                'encounter/*.read',
                'observation/*.read',
                'medication/*.read'
            ],
            rateLimit: {
                requestsPerMinute: 100,
                burstLimit: 20
            }
        },

        CERNER: {
            baseUrl: process.env.REACT_APP_CERNER_BASE_URL || 'https://cerner.example.com',
            apiVersion: 'v1',
            authType: 'OAuth2',
            timeout: 30000,
            retryAttempts: 3,
            endpoints: {
                patients: '/api/patients',
                encounters: '/api/encounters',
                observations: '/api/observations',
                medications: '/api/medications',
                practitioners: '/api/practitioners'
            },
            scopes: [
                'patient/*.read',
                'practitioner/*.read',
                'encounter/*.read'
            ],
            rateLimit: {
                requestsPerMinute: 80,
                burstLimit: 15
            }
        },

        FHIR: {
            baseUrl: process.env.REACT_APP_FHIR_BASE_URL || 'https://fhir.example.com',
            apiVersion: 'R4',
            authType: 'OAuth2',
            timeout: 30000,
            retryAttempts: 3,
            resources: [
                'Patient',
                'Encounter',
                'Observation',
                'MedicationRequest',
                'Practitioner',
                'Organization',
                'Location'
            ],
            rateLimit: {
                requestsPerMinute: 120,
                burstLimit: 25
            }
        },

        HL7: {
            host: process.env.REACT_APP_HL7_HOST || 'localhost',
            port: parseInt(process.env.REACT_APP_HL7_PORT) || 8080,
            encoding: 'UTF-8',
            timeout: 30000,
            retryAttempts: 3,
            messageTypes: [
                'ADT^A01', // Patient admission
                'ADT^A03', // Patient discharge
                'ADT^A08', // Patient update
                'ORU^R01', // Observation result
                'ORM^O01'  // Medication order
            ]
        },

        CUSTOM: {
            baseUrl: process.env.REACT_APP_CUSTOM_BASE_URL,
            apiKey: process.env.REACT_APP_CUSTOM_API_KEY,
            timeout: 30000,
            retryAttempts: 3,
            endpoints: {
                patients: '/api/patients',
                encounters: '/api/encounters',
                observations: '/api/observations',
                medications: '/api/medications'
            }
        }
    },

    // Data synchronization configuration
    SYNC: {
        // Sync intervals (in milliseconds)
        intervals: {
            full: 3600000, // 1 hour
            incremental: 300000, // 5 minutes
            realTime: 15000 // 15 seconds
        },

        // Data retention settings
        retention: {
            patients: 2592000000, // 30 days
            encounters: 7776000000, // 90 days
            observations: 2592000000, // 30 days
            medications: 2592000000, // 30 days
            alerts: 604800000 // 7 days
        },

        // Batch processing settings
        batch: {
            enabled: true,
            maxBatchSize: 100,
            batchTimeout: 5000
        }
    },

    // Security configuration
    SECURITY: {
        // Authentication settings
        auth: {
            tokenRefresh: {
                enabled: true,
                refreshThreshold: 300000 // 5 minutes before expiry
            },
            tokenCache: {
                enabled: true,
                maxAge: 3600000 // 1 hour
            }
        },

        // Encryption settings
        encryption: {
            enabled: true,
            algorithm: 'AES-256-GCM',
            keyRotation: {
                enabled: true,
                interval: 86400000 // 24 hours
            }
        },

        // Audit logging
        audit: {
            level: 'INFO', // DEBUG, INFO, WARN, ERROR
            retention: 31536000000, // 1 year
            sensitiveFields: [
                'ssn',
                'creditCard',
                'password',
                'token'
            ]
        }
    },

    // Error handling configuration
    ERROR_HANDLING: {
        // Retry logic
        retry: {
            enabled: true,
            maxAttempts: 3,
            baseDelay: 1000,
            maxDelay: 30000,
            backoffMultiplier: 2
        },

        // Circuit breaker
        circuitBreaker: {
            enabled: true,
            failureThreshold: 5,
            recoveryTimeout: 60000,
            monitoringWindow: 300000
        },

        // Fallback mechanisms
        fallback: {
            enabled: true,
            useCachedData: true,
            showUserFriendlyErrors: true
        }
    },

    // Monitoring and alerting
    MONITORING: {
        // Performance metrics
        metrics: {
            responseTime: true,
            errorRate: true,
            throughput: true,
            availability: true
        },

        // Alert thresholds
        alerts: {
            highErrorRate: 0.05, // 5%
            slowResponseTime: 5000, // 5 seconds
            lowAvailability: 0.95 // 95%
        }
    },

    // Department-specific settings
    DEPARTMENTS: {
        'Internal Medicine': {
            priority: 1,
            syncInterval: 15000, // 15 seconds
            dataTypes: ['patients', 'encounters', 'observations', 'medications'],
            filters: {
                status: ['active', 'admitted'],
                location: ['3rd Floor', 'Internal Medicine Ward']
            }
        },

        'Emergency Department': {
            priority: 1,
            syncInterval: 5000, // 5 seconds
            dataTypes: ['patients', 'encounters', 'observations', 'medications', 'alerts'],
            filters: {
                status: ['active', 'waiting', 'admitted'],
                location: ['Emergency Department', 'ED Triage']
            }
        },

        'Intensive Care Unit': {
            priority: 1,
            syncInterval: 10000, // 10 seconds
            dataTypes: ['patients', 'encounters', 'observations', 'medications', 'alerts'],
            filters: {
                status: ['active', 'admitted'],
                location: ['ICU', 'Intensive Care']
            }
        }
    },

    // Environment-specific settings
    ENVIRONMENTS: {
        development: {
            syncInterval: 5000, // 5 seconds
            logLevel: 'DEBUG',
            enableMockData: true,
            enableDebugMode: true
        },

        staging: {
            syncInterval: 30000, // 30 seconds
            logLevel: 'INFO',
            enableMockData: false,
            enableDebugMode: false
        },

        production: {
            syncInterval: 60000, // 60 seconds
            logLevel: 'WARN',
            enableMockData: false,
            enableDebugMode: false,
            enableCircuitBreaker: true
        }
    }
}

// Helper functions for configuration access
export const getSystemConfig = (systemType) => {
    return HOSPITAL_CONFIG.SYSTEMS[systemType] || null
}

export const getPrimarySystem = () => {
    return HOSPITAL_CONFIG.PRIMARY_SYSTEM
}

export const getSecondarySystems = () => {
    return HOSPITAL_CONFIG.SECONDARY_SYSTEMS.filter(system => system.enabled)
}

export const getSyncConfig = () => {
    return HOSPITAL_CONFIG.SYNC
}

export const getDepartmentConfig = (department) => {
    return HOSPITAL_CONFIG.DEPARTMENTS[department] || null
}

export const getEnvironmentConfig = () => {
    const env = process.env.NODE_ENV || 'development'
    return HOSPITAL_CONFIG.ENVIRONMENTS[env] || HOSPITAL_CONFIG.ENVIRONMENTS.development
}

export const isFeatureEnabled = (feature) => {
    switch (feature) {
        case 'ai':
            return HOSPITAL_CONFIG.AI?.enabled || false
        case 'localModel':
            return HOSPITAL_CONFIG.AI?.localModel?.enabled || false
        case 'secureEndpoint':
            return HOSPITAL_CONFIG.AI?.secureEndpoint?.enabled || false
        case 'auditLogging':
            return HOSPITAL_CONFIG.SECURITY?.audit?.enabled || false
        case 'encryption':
            return HOSPITAL_CONFIG.SECURITY?.encryption?.enabled || false
        default:
            return false
    }
} 