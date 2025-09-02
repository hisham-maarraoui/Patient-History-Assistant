import clinicalBERTService from './clinicalBERT'

// Test function to verify ClinicalBERT integration
export const testClinicalBERT = async () => {
    console.log('Testing Enhanced Rule-Based Medical AI...')

    try {
        // Check current status
        const status = clinicalBERTService.getStatus()
        console.log('Current status:', status)

        // Initialize the service
        const initialized = await clinicalBERTService.initialize()
        console.log('Initialization result:', initialized)

        if (!initialized) {
            const errorStatus = clinicalBERTService.getStatus()
            console.log('Initialization failed, status:', errorStatus)

            return {
                success: false,
                error: errorStatus.error || 'Initialization failed',
                status: errorStatus
            }
        }

        // Test with sample medical text
        const sampleText = `
    Patient: John Doe, 65 year old male
    Primary Diagnosis: Acute myocardial infarction
    Admitted: 2024-01-15
    Current Status: Stable
    Room: 302
    
    Vital Signs:
    Blood Pressure: 160/95 mmHg
    Heart Rate: 110 bpm
    Temperature: 98.6°F
    O2 Saturation: 92%
    
    Current Medications: Aspirin, Metoprolol, Lisinopril
    Allergies: Penicillin allergy
    Lab Results: Troponin elevated, CK-MB positive
    
    Past Medical History: Hypertension, Diabetes mellitus type 2
    Resolved: Chest pain resolved with treatment
    `

        console.log('Analyzing sample medical text...')
        const analysis = await clinicalBERTService.analyzeMedicalDocument(sampleText)
        console.log('Analysis result:', analysis)

        // Extract issues
        const currentIssues = await clinicalBERTService.extractCurrentIssues(analysis)
        const resolvedIssues = await clinicalBERTService.extractResolvedIssues(analysis)

        console.log('Current issues found:', currentIssues.length)
        console.log('Resolved issues found:', resolvedIssues.length)
        console.log('Overall confidence:', analysis.confidence)

        return {
            success: true,
            currentIssues: currentIssues.length,
            resolvedIssues: resolvedIssues.length,
            confidence: analysis.confidence,
            processingTime: analysis.processingTime,
            status: clinicalBERTService.getStatus(),
            details: {
                currentIssues: currentIssues,
                resolvedIssues: resolvedIssues,
                entities: analysis.entities.length,
                classifications: analysis.classifications.length
            }
        }

    } catch (error) {
        console.error('Enhanced Rule-Based Medical AI test failed:', error)

        return {
            success: false,
            error: error.message,
            status: clinicalBERTService.getStatus()
        }
    }
}

// Export for use in components
export default testClinicalBERT 