/**
 * Secure AI Service for Patient History Summarization
 * 
 * This service provides AI-powered patient history summarization while maintaining
 * strict privacy and HIPAA compliance. It uses local AI models or secure,
 * hospital-approved AI services that don't send data to external providers.
 */

import clinicalBERTService from './clinicalBERT'

class SecureAIService {
    constructor() {
        this.isInitialized = false
        this.modelType = 'ClinicalBERT'
    }

    async initialize() {
        try {
            console.log('Initializing Secure AI Service...')
            await clinicalBERTService.initialize()
            this.isInitialized = true
            console.log('Secure AI Service initialized successfully')
            return true
        } catch (error) {
            console.error('Failed to initialize Secure AI Service:', error)
            return false
        }
    }

    async generatePatientSummary(patientData) {
        try {
            if (!this.isInitialized) {
                await this.initialize()
            }

            // Create a comprehensive text representation of patient data
            const patientText = this.createPatientText(patientData)

            // Use ClinicalBERT to analyze the patient data
            const analysis = await clinicalBERTService.analyzeMedicalDocument(patientText)

            // Extract current and resolved issues
            const currentIssues = await clinicalBERTService.extractCurrentIssues(analysis)
            const resolvedIssues = await clinicalBERTService.extractResolvedIssues(analysis)

            // Generate summary using ClinicalBERT insights
            const summary = this.generateSummaryFromAnalysis(patientData, currentIssues, resolvedIssues, analysis)

            return {
                summary: summary,
                method: 'clinical_bert',
                confidence: analysis.confidence,
                processingTime: analysis.processingTime,
                issues: {
                    current: currentIssues,
                    resolved: resolvedIssues,
                    total: currentIssues.length + resolvedIssues.length
                },
                highlightedDocument: this.createHighlightedDocument(patientText, currentIssues, resolvedIssues)
            }

        } catch (error) {
            console.error('ClinicalBERT analysis failed, using fallback:', error)
            return this.fallbackSummary(patientData)
        }
    }

    createPatientText(patientData) {
        const sections = []

        // Demographics
        sections.push(`Patient: ${patientData.name}, ${patientData.age} year old ${patientData.gender}`)

        // Diagnosis
        if (patientData.diagnosis) {
            sections.push(`Primary Diagnosis: ${patientData.diagnosis}`)
        }

        // Admission info
        if (patientData.admissionDate) {
            sections.push(`Admitted: ${new Date(patientData.admissionDate).toLocaleDateString()}`)
        }

        // Current status
        if (patientData.status) {
            sections.push(`Current Status: ${patientData.status}`)
        }

        // Comorbidities
        if (patientData.comorbidities && patientData.comorbidities.length > 0) {
            sections.push(`Comorbidities: ${patientData.comorbidities.join(', ')}`)
        }

        // Allergies
        if (patientData.allergies && patientData.allergies.length > 0) {
            sections.push(`Allergies: ${patientData.allergies.join(', ')}`)
        }

        // Current medications
        if (patientData.medications && patientData.medications.length > 0) {
            sections.push(`Current Medications: ${patientData.medications.join(', ')}`)
        }

        // Vital signs
        if (patientData.vitalSigns) {
            const vitals = patientData.vitalSigns
            sections.push(`Vital Signs: BP ${vitals.bloodPressure}, HR ${vitals.heartRate} bpm, Temp ${vitals.temperature}°F, O2 ${vitals.oxygenSaturation}%`)
        }

        // Notes
        if (patientData.notes) {
            sections.push(`Recent Notes: ${patientData.notes}`)
        }

        return sections.join('\n')
    }

    generateSummaryFromAnalysis(patientData, currentIssues, resolvedIssues, analysis) {
        const summary = []

        // Patient overview
        summary.push(`Patient Summary (${patientData.age} year old ${patientData.gender}):`)
        summary.push('')

        // Primary diagnosis
        if (patientData.diagnosis) {
            summary.push(`Primary Diagnosis: ${patientData.diagnosis}`)
        }

        // Admission info
        if (patientData.admissionDate) {
            summary.push(`Admitted: ${new Date(patientData.admissionDate).toLocaleDateString()}`)
        }

        // Current status
        if (patientData.status) {
            summary.push(`Current Status: ${patientData.status}`)
        }

        // Room info
        if (patientData.room) {
            summary.push(`Room: ${patientData.room}`)
        }

        summary.push('')

        // Current issues from ClinicalBERT
        if (currentIssues.length > 0) {
            summary.push(`Current Issues (${currentIssues.length}):`)
            currentIssues.forEach(issue => {
                summary.push(`• ${issue.description} (${issue.severity} priority, ${Math.round(issue.confidence * 100)}% confidence)`)
            })
            summary.push('')
        }

        // Resolved issues from ClinicalBERT
        if (resolvedIssues.length > 0) {
            summary.push(`Resolved Issues (${resolvedIssues.length}):`)
            resolvedIssues.forEach(issue => {
                summary.push(`• ${issue.description} - Resolved (${Math.round(issue.confidence * 100)}% confidence)`)
            })
            summary.push('')
        }

        // Vital signs
        if (patientData.vitalSigns) {
            const vitals = patientData.vitalSigns
            summary.push('Vital Signs:')
            summary.push(`• Blood Pressure: ${vitals.bloodPressure}`)
            summary.push(`• Heart Rate: ${vitals.heartRate} bpm`)
            summary.push(`• Temperature: ${vitals.temperature}°F`)
            summary.push(`• O2 Saturation: ${vitals.oxygenSaturation}%`)
            summary.push('')
        }

        // Medications
        if (patientData.medications && patientData.medications.length > 0) {
            summary.push(`Current Medications: ${patientData.medications.join(', ')}`)
            summary.push('')
        }

        // Allergies
        if (patientData.allergies && patientData.allergies.length > 0) {
            summary.push(`Allergies: ${patientData.allergies.join(', ')}`)
            summary.push('')
        }

        // Recent notes
        if (patientData.notes) {
            const truncatedNotes = patientData.notes.length > 200
                ? patientData.notes.substring(0, 200) + '...'
                : patientData.notes
            summary.push(`Recent Notes: ${truncatedNotes}`)
            summary.push('')
        }

        // AI confidence
        summary.push(`AI Analysis Confidence: ${Math.round(analysis.confidence * 100)}%`)
        summary.push(`Last Updated: ${new Date(patientData.lastUpdated).toLocaleDateString()}`)

        return summary.join('\n')
    }

    createHighlightedDocument(patientText, currentIssues, resolvedIssues) {
        const lines = patientText.split('\n')
        const highlightedLines = lines.map((line, index) => {
            const lineIssues = {
                current: currentIssues.filter(issue =>
                    line.toLowerCase().includes(issue.text.toLowerCase())
                ),
                resolved: resolvedIssues.filter(issue =>
                    line.toLowerCase().includes(issue.text.toLowerCase())
                )
            }

            return {
                text: line,
                lineNumber: index + 1,
                issues: lineIssues
            }
        })

        return {
            title: 'AI-Generated Patient Summary',
            metadata: {
                totalIssues: currentIssues.length + resolvedIssues.length,
                currentIssues: currentIssues.length,
                resolvedIssues: resolvedIssues.length,
                confidence: Math.round((currentIssues.reduce((sum, i) => sum + i.confidence, 0) / Math.max(currentIssues.length, 1)) * 100)
            },
            content: {
                demographics: lines.slice(0, 3).join('\n'),
                currentIssues: currentIssues,
                resolvedIssues: resolvedIssues,
                vitals: lines.filter(line => line.includes('Vital Signs')).join('\n'),
                medications: lines.filter(line => line.includes('Medications')).join('\n'),
                allergies: lines.filter(line => line.includes('Allergies')).join('\n')
            },
            highlightedLines
        }
    }

    fallbackSummary(patientData) {
        // Fallback to rule-based summary if ClinicalBERT fails
        console.log('Using fallback rule-based summary')

        const summary = `Patient Summary (${patientData.age} year old ${patientData.gender}):
        
Primary Diagnosis: ${patientData.diagnosis}
Admitted: ${new Date(patientData.admissionDate).toLocaleDateString()}

Current Status: ${patientData.status}
Room: ${patientData.room}

Current Issues:
• Primary diagnosis: ${patientData.diagnosis}
${patientData.allergies && patientData.allergies.length > 0 ? `• Allergies: ${patientData.allergies.join(', ')}` : ''}

Vital Signs:
• Blood Pressure: ${patientData.vitalSigns.bloodPressure}
• Heart Rate: ${patientData.vitalSigns.heartRate} bpm
• Temperature: ${patientData.vitalSigns.temperature}°F
• O2 Saturation: ${patientData.vitalSigns.oxygenSaturation}%

${patientData.medications && patientData.medications.length > 0 ? `Current Medications: ${patientData.medications.join(', ')}
` : ''}${patientData.notes ? `Recent Notes: ${patientData.notes.substring(0, 200)}${patientData.notes.length > 200 ? '...' : ''}
` : ''}Last Updated: ${new Date(patientData.lastUpdated).toLocaleDateString()}`

        return {
            summary: summary,
            method: 'rule_based_fallback',
            confidence: 0.6,
            processingTime: 0,
            issues: {
                current: [{
                    type: 'diagnosis',
                    text: patientData.diagnosis,
                    severity: 'medium',
                    confidence: 0.8,
                    description: `Primary diagnosis: ${patientData.diagnosis}`
                }],
                resolved: [],
                total: 1
            }
        }
    }

    async analyzeMedicalDocument(text) {
        try {
            if (!this.isInitialized) {
                await this.initialize()
            }

            return await clinicalBERTService.analyzeMedicalDocument(text)
        } catch (error) {
            console.error('Error analyzing medical document:', error)
            throw error
        }
    }
}

// Create singleton instance
const secureAIService = new SecureAIService()

export default secureAIService 