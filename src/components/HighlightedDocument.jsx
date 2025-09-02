import React from 'react'
import { motion } from 'framer-motion'
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  DocumentTextIcon,
  ClockIcon
} from '@heroicons/react/24/outline'

const HighlightedDocument = ({ document, onClose }) => {
  if (!document) return null

  const getHighlightStyle = (highlight) => {
    return {
      backgroundColor: highlight.color + '20', // Add transparency
      borderLeft: `3px solid ${highlight.color}`,
      padding: '4px 8px',
      margin: '2px 0',
      borderRadius: '4px'
    }
  }

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high':
        return <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />
      case 'medium':
        return <InformationCircleIcon className="w-4 h-4 text-yellow-500" />
      case 'low':
        return <InformationCircleIcon className="w-4 h-4 text-blue-500" />
      default:
        return <InformationCircleIcon className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusIcon = (type) => {
    switch (type) {
      case 'resolved':
        return <CheckCircleIcon className="w-4 h-4 text-green-500" />
      case 'current':
        return <ClockIcon className="w-4 h-4 text-blue-500" />
      case 'allergy':
        return <ExclamationTriangleIcon className="w-4 h-4 text-red-500" />
      default:
        return <DocumentTextIcon className="w-4 h-4 text-gray-500" />
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50 }}
        animate={{ y: 0 }}
        className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold flex items-center">
                <DocumentTextIcon className="w-6 h-6 mr-2" />
                {document.title}
              </h2>
              <p className="text-blue-100 mt-1">
                AI-Generated Highlighted Patient History
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          {/* Document Metadata */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3">
              <div className="font-semibold">Total Issues</div>
              <div className="text-2xl font-bold">{document.metadata.totalIssues}</div>
            </div>
            <div className="bg-yellow-500 bg-opacity-30 rounded-lg p-3">
              <div className="font-semibold">Current Issues</div>
              <div className="text-2xl font-bold">{document.metadata.currentIssues}</div>
            </div>
            <div className="bg-green-500 bg-opacity-30 rounded-lg p-3">
              <div className="font-semibold">Resolved Issues</div>
              <div className="text-2xl font-bold">{document.metadata.resolvedIssues}</div>
            </div>
            <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3">
              <div className="font-semibold">Generated</div>
              <div className="text-sm">{new Date(document.metadata.generatedAt).toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Document Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="space-y-6">
            {document.sections.map((section, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 rounded-lg p-4"
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center">
                  {section.title === 'Current Issues' && <ClockIcon className="w-5 h-5 mr-2 text-blue-500" />}
                  {section.title === 'Resolved Issues' && <CheckCircleIcon className="w-5 h-5 mr-2 text-green-500" />}
                  {section.title === 'Medications & Allergies' && <ExclamationTriangleIcon className="w-5 h-5 mr-2 text-red-500" />}
                  {section.title}
                </h3>
                
                <div className="space-y-2">
                  {section.highlights && section.highlights.length > 0 ? (
                    // Render with highlights
                    <div className="space-y-2">
                      {section.content.split('\n').map((line, lineIndex) => {
                        let highlightedLine = line
                        const lineHighlights = section.highlights.filter(h => 
                          line.includes(h.text)
                        )
                        
                        if (lineHighlights.length > 0) {
                          return (
                            <div key={lineIndex} className="flex items-start space-x-2">
                              <div className="flex-shrink-0 mt-1">
                                {getStatusIcon(lineHighlights[0].type)}
                              </div>
                              <div 
                                className="flex-1"
                                style={getHighlightStyle(lineHighlights[0])}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-medium">{line}</span>
                                  <div className="flex items-center space-x-1">
                                    {getSeverityIcon(lineHighlights[0].severity)}
                                    <span className="text-xs text-gray-600 capitalize">
                                      {lineHighlights[0].severity} {lineHighlights[0].type}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )
                        } else {
                          return (
                            <div key={lineIndex} className="text-gray-700 pl-6">
                              {line}
                            </div>
                          )
                        }
                      })}
                    </div>
                  ) : (
                    // Render without highlights
                    <div className="text-gray-700 pl-6">
                      {section.content.split('\n').map((line, lineIndex) => (
                        <div key={lineIndex}>{line}</div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 p-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span>High Priority</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Medium Priority</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Resolved</span>
              </div>
            </div>
            <div className="text-xs">
              AI-Powered Analysis • HIPAA Compliant
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default HighlightedDocument 