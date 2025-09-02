// Enhanced Medical AI Service with better negative statement detection
class ClinicalBERTService {
    constructor() {
        this.isInitialized = false
        this.medicalPatterns = {
            // Current conditions - positive statements
            currentConditions: [
                { pattern: /diagnosed with (\w+)/gi, type: 'diagnosis' },
                { pattern: /has (\w+)/gi, type: 'diagnosis' },
                { pattern: /suffers from (\w+)/gi, type: 'diagnosis' },
                { pattern: /history of (\w+)/gi, type: 'diagnosis' },
                { pattern: /(\w+) mellitus/gi, type: 'diagnosis' },
                { pattern: /(\w+) pain/gi, type: 'symptom' },
                { pattern: /shortness of breath/gi, type: 'symptom' },
                { pattern: /dyspnea/gi, type: 'symptom' },
                { pattern: /chest pain/gi, type: 'symptom' },
                { pattern: /hypertension/gi, type: 'diagnosis' },
                { pattern: /htn/gi, type: 'diagnosis' },
                { pattern: /hyperlipidemia/gi, type: 'diagnosis' },
                { pattern: /high cholesterol/gi, type: 'diagnosis' },
                { pattern: /allergy to (\w+)/gi, type: 'allergy' },
                { pattern: /allergic to (\w+)/gi, type: 'allergy' }
            ],

            // Negative statements - resolved/absent conditions
            negativeStatements: [
                { pattern: /does not have (\w+)/gi, type: 'resolved' },
                { pattern: /no (\w+)/gi, type: 'resolved' },
                { pattern: /denies (\w+)/gi, type: 'resolved' },
                { pattern: /negative for (\w+)/gi, type: 'resolved' },
                { pattern: /nor does (he|she) have (\w+)/gi, type: 'resolved' },
                { pattern: /never had (\w+)/gi, type: 'resolved' },
                { pattern: /never been told (he|she) has (\w+)/gi, type: 'resolved' },
                { pattern: /does not smoke/gi, type: 'resolved' },
                { pattern: /quit (\d+) years ago/gi, type: 'resolved' },
                { pattern: /no longer (\w+)/gi, type: 'resolved' }
            ],

            // Resolved conditions - past procedures/conditions
            resolvedConditions: [
                { pattern: /(\w+)ectomy/gi, type: 'surgical_history' },
                { pattern: /(\d{4}): (\w+)/gi, type: 'surgical_history' },
                { pattern: /total abdominal hysterectomy/gi, type: 'surgical_history' },
                { pattern: /bilateral oophorectomy/gi, type: 'surgical_history' },
                { pattern: /tah/gi, type: 'surgical_history' },
                { pattern: /bso/gi, type: 'surgical_history' },
                { pattern: /uterine fibroids/gi, type: 'condition' },
                { pattern: /fibroids/gi, type: 'condition' }
            ]
        }
    }

    async initialize() {
        console.log('Initializing Enhanced Medical AI...')
        this.isInitialized = true
        console.log('Enhanced Medical AI initialized successfully')
        return true
    }

    async analyzeMedicalDocument(content) {
        if (!this.isInitialized) {
            await this.initialize()
        }

        const lines = content.split('\n')
        const analysis = {
            currentIssues: [],
            resolvedIssues: [],
            text: content,
            lines: lines
        }

        lines.forEach((line, lineIndex) => {
            const lowerLine = line.toLowerCase()

            // Check for negative statements first (higher priority)
            this.medicalPatterns.negativeStatements.forEach(pattern => {
                const matches = [...line.matchAll(pattern.pattern)]
                matches.forEach(match => {
                    const condition = match[2] || match[1]
                    if (condition && condition.length > 2) {
                        analysis.resolvedIssues.push({
                            text: `No ${condition}`,
                            type: pattern.type,
                            line: lineIndex,
                            severity: 'low',
                            description: `Resolved: ${condition} ruled out`,
                            confidence: 0.9
                        })
                    }
                })
            })

            // Check for current conditions
            this.medicalPatterns.currentConditions.forEach(pattern => {
                const matches = [...line.matchAll(pattern.pattern)]
                matches.forEach(match => {
                    const condition = match[1]
                    if (condition && condition.length > 2) {
                        // Skip if this is already marked as resolved
                        const isResolved = analysis.resolvedIssues.some(issue =>
                            issue.text.toLowerCase().includes(condition.toLowerCase())
                        )

                        if (!isResolved) {
                            analysis.currentIssues.push({
                                text: condition,
                                type: pattern.type,
                                line: lineIndex,
                                severity: this.assessSeverity(condition),
                                description: `Current ${pattern.type}: ${condition}`,
                                confidence: 0.8
                            })
                        }
                    }
                })
            })

            // Check for resolved conditions
            this.medicalPatterns.resolvedConditions.forEach(pattern => {
                const matches = [...line.matchAll(pattern.pattern)]
                matches.forEach(match => {
                    const condition = match[1] || match[2] || match[0]
                    if (condition && condition.length > 2) {
                        analysis.resolvedIssues.push({
                            text: condition,
                            type: pattern.type,
                            line: lineIndex,
                            severity: 'low',
                            description: `Resolved: ${condition}`,
                            confidence: 0.7
                        })
                    }
                })
            })
        })

        // Remove duplicates
        analysis.currentIssues = this.deduplicateEntities(analysis.currentIssues)
        analysis.resolvedIssues = this.deduplicateEntities(analysis.resolvedIssues)

        return analysis
    }

    assessSeverity(condition) {
        const highSeverity = ['heart', 'cardiac', 'chest pain', 'shortness of breath', 'diabetes', 'hypertension']
        const mediumSeverity = ['allergy', 'pain', 'dyspnea']

        const lowerCondition = condition.toLowerCase()

        if (highSeverity.some(term => lowerCondition.includes(term))) {
            return 'high'
        } else if (mediumSeverity.some(term => lowerCondition.includes(term))) {
            return 'medium'
        }

        return 'low'
    }

    deduplicateEntities(entities) {
        return entities.filter((entity, index, self) =>
            index === self.findIndex(e =>
                e.text.toLowerCase() === entity.text.toLowerCase() &&
                e.line === entity.line
            )
        )
    }

    async extractCurrentIssues(analysis) {
        return analysis.currentIssues || []
    }

    async extractResolvedIssues(analysis) {
        return analysis.resolvedIssues || []
    }

    getStatus() {
        return {
            initialized: this.isInitialized,
            model: 'Enhanced Medical AI',
            version: '2.0'
        }
    }
}

const clinicalBERTService = new ClinicalBERTService()
export default clinicalBERTService 