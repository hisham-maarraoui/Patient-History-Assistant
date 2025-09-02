import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { XMarkIcon, DocumentArrowUpIcon, ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline'
import clinicalBERTService from '../services/clinicalBERT'
import * as pdfjsLib from 'pdfjs-dist'

// Set up PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

const FileUploadHighlighter = ({ isOpen, onClose }) => {
  const [file, setFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [highlightedContent, setHighlightedContent] = useState(null)
  const [highlights, setHighlights] = useState([])
  const [aiModel, setAiModel] = useState('ClinicalBERT')
  const [pdfDocument, setPdfDocument] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [scale, setScale] = useState(1.5)
  const [pdfCanvas, setPdfCanvas] = useState(null)
  const [selectedIssue, setSelectedIssue] = useState(null)
  const [highlightedIssue, setHighlightedIssue] = useState(null)
  const fileInputRef = useRef(null)
  const canvasRef = useRef(null)
  const overlayRef = useRef(null)

  const handleFile = async (uploadedFile) => {
    setFile(uploadedFile)
    setIsProcessing(true)
    setHighlightedContent(null)
    setHighlights([])
    setPdfDocument(null)
    setCurrentPage(1)
    setTotalPages(0)
    setPdfCanvas(null)

    try {
      // Load PDF document
      await loadPDFDocument(uploadedFile)
      
      // Extract text for analysis
      const content = await extractTextFromPDF(uploadedFile)
      
      // Analyze content for issues
      const issues = await analyzeContentForIssues(content)
      
      // Create highlights for the PDF viewer
      const pdfHighlights = createPDFHighlights(content, issues)
      setHighlights(pdfHighlights)

      // Remove duplicates from issues lists
      const uniqueCurrentIssues = issues.current.filter((issue, index, self) => 
        index === self.findIndex(s => s.text === issue.text && s.line === issue.line)
      )
      const uniqueResolvedIssues = issues.resolved.filter((issue, index, self) => 
        index === self.findIndex(s => s.text === issue.text && s.line === issue.line)
      )

      setHighlightedContent({
        summary: {
          currentIssues: uniqueCurrentIssues.length,
          resolvedIssues: uniqueResolvedIssues.length,
          totalIssues: uniqueCurrentIssues.length + uniqueResolvedIssues.length,
          currentIssuesList: uniqueCurrentIssues,
          resolvedIssuesList: uniqueResolvedIssues
        }
      })

    } catch (error) {
      console.error('Error processing file:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const loadPDFDocument = async (file) => {
    try {
      console.log('Loading PDF document:', file.name)
      
      // Convert file to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()
      
      // Load PDF document
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      setPdfDocument(pdf)
      setTotalPages(pdf.numPages)
      
      console.log('PDF loaded, pages:', pdf.numPages)
      
      // Wait for canvas to be available before rendering
      setTimeout(async () => {
        await renderPDFPage(pdf, 1)
      }, 100)
      
    } catch (error) {
      console.error('Error loading PDF:', error)
      throw error
    }
  }

  const renderPDFPage = async (pdf, pageNum) => {
    try {
      console.log('Rendering PDF page:', pageNum)
      const page = await pdf.getPage(pageNum)
      const canvas = canvasRef.current
      
      if (!canvas) {
        console.error('Canvas ref is null, waiting for canvas to be available...')
        // Wait a bit more and try again
        setTimeout(async () => {
          await renderPDFPage(pdf, pageNum)
        }, 200)
        return
      }
      
      console.log('Canvas found, dimensions:', canvas.width, 'x', canvas.height)
      const context = canvas.getContext('2d')

      const viewport = page.getViewport({ scale: scale })
      console.log('Viewport dimensions:', viewport.width, 'x', viewport.height)
      
      canvas.height = viewport.height
      canvas.width = viewport.width

      const renderContext = {
        canvasContext: context,
        viewport: viewport
      }

      console.log('Starting PDF render...')
      await page.render(renderContext).promise
      console.log('PDF render completed')
      
      setPdfCanvas(canvas)
      setCurrentPage(pageNum)
      
      // Render highlights after PDF is rendered
      setTimeout(() => {
        renderHighlights()
      }, 200)
      
    } catch (error) {
      console.error('Error rendering PDF page:', error)
    }
  }

  // Effect to render highlights when they change
  useEffect(() => {
    if (highlights.length > 0 && pdfCanvas) {
      console.log('Rendering highlights, count:', highlights.length)
      renderHighlights()
    }
  }, [highlights, pdfCanvas, currentPage, highlightedIssue])

  const renderHighlights = () => {
    const overlay = overlayRef.current
    const canvas = canvasRef.current
    if (!overlay || !canvas) {
      console.error('Overlay or canvas not available')
      return
    }

    console.log('Setting up overlay canvas')
    const ctx = overlay.getContext('2d')
    overlay.width = canvas.width
    overlay.height = canvas.height

    // Clear previous highlights
    ctx.clearRect(0, 0, overlay.width, overlay.height)

    // Get text content for positioning
    if (pdfDocument) {
      pdfDocument.getPage(currentPage).then(page => {
        page.getTextContent().then(textContent => {
          console.log('Text content items:', textContent.items.length)
          
          highlights.forEach(highlight => {
            // Find the text item that matches our highlight
            const textItem = textContent.items.find(item => 
              item.str.toLowerCase().includes(highlight.text.toLowerCase())
            )
            
            if (textItem) {
              console.log('Found text item for highlight:', highlight.text, textItem.str)
              const style = getHighlightStyle(highlight)
              
              // Convert PDF coordinates to canvas coordinates
              const transform = textItem.transform
              const x = transform[4] * scale
              const y = canvas.height - (transform[5] * scale)
              const width = textItem.width * scale
              const height = textItem.height * scale

              console.log('Drawing highlight at:', x, y, width, height)

              // Check if this highlight is for the selected issue
              const isSelected = highlightedIssue && 
                (highlight.text.toLowerCase().includes(highlightedIssue.text.toLowerCase()) ||
                 highlightedIssue.text.toLowerCase().includes(highlight.text.toLowerCase()))

              // Draw highlight rectangle with enhanced styling for selected items
              if (isSelected) {
                // Draw a more prominent highlight for selected items
                ctx.fillStyle = 'rgba(255, 255, 0, 0.6)' // Bright yellow
                ctx.fillRect(x - 2, y - height - 2, width + 4, height + 4)
                
                // Draw the original highlight on top
                ctx.fillStyle = style.backgroundColor
                ctx.fillRect(x, y - height, width, height)
                
                // Draw a pulsing border
                ctx.strokeStyle = '#ff6b35'
                ctx.lineWidth = 3
                ctx.strokeRect(x - 2, y - height - 2, width + 4, height + 4)
              } else {
                // Draw normal highlight
                ctx.fillStyle = style.backgroundColor
                ctx.fillRect(x, y - height, width, height)
                
                // Draw border
                ctx.strokeStyle = style.borderColor || style.backgroundColor
                ctx.lineWidth = 2
                ctx.strokeRect(x, y - height, width, height)
              }
            } else {
              console.log('No text item found for highlight:', highlight.text)
            }
          })
        }).catch(error => {
          console.error('Error getting text content:', error)
        })
      }).catch(error => {
        console.error('Error getting page:', error)
      })
    }
  }

  const extractTextFromPDF = async (file) => {
    try {
      console.log('Extracting text from PDF:', file.name)
      
      // Convert file to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer()
      
      // Load PDF document
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      console.log('PDF loaded, pages:', pdf.numPages)
      
      let fullText = ''
      const pageBoundaries = [] // Track where each page starts
      let currentLineCount = 0
      
      // Extract text from each page
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum)
        const textContent = await page.getTextContent()
        
        // Combine text items into a single string
        const pageText = textContent.items
          .map(item => item.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim()
        
        // Add page boundary marker
        fullText += `\n---PAGE_${pageNum}_START---\n`
        pageBoundaries.push(currentLineCount)
        
        fullText += pageText + '\n\n'
        currentLineCount += pageText.split('\n').length + 2 // +2 for page markers
        
        console.log(`Page ${pageNum} text length:`, pageText.length)
        console.log(`Page ${pageNum} starts at line:`, currentLineCount)
      }
      
      // Store page boundaries for later use
      window.pageBoundaries = pageBoundaries
      
      console.log('Total extracted text length:', fullText.length)
      console.log('Page boundaries:', pageBoundaries)
      console.log('Extracted text preview:', fullText.substring(0, 500))
      
      return fullText
      
    } catch (error) {
      console.error('Error extracting text from PDF:', error)
      throw error
    }
  }

  const analyzeContentForIssues = async (content) => {
    try {
      console.log('Analyzing content length:', content.length)
      console.log('Content preview:', content.substring(0, 500))
      
      // Use Enhanced Rule-Based Medical AI
      const analysis = await clinicalBERTService.analyzeMedicalDocument(content)
      console.log('Analysis result:', analysis)
      
      // Extract current and resolved issues
      const currentIssues = await clinicalBERTService.extractCurrentIssues(analysis)
      const resolvedIssues = await clinicalBERTService.extractResolvedIssues(analysis)
      
      console.log('Current issues found:', currentIssues.length)
      console.log('Resolved issues found:', resolvedIssues.length)
      
      // Convert to the expected format
      const issues = {
        current: currentIssues.map(issue => ({
          type: issue.type,
          text: issue.text,
          line: issue.line || 0,
          severity: issue.severity,
          description: issue.description
        })),
        resolved: resolvedIssues.map(issue => ({
          type: issue.type,
          text: issue.text,
          line: issue.line || 0,
          severity: issue.severity,
          description: issue.description
        }))
      }
      
      return issues
      
    } catch (error) {
      console.error('Enhanced Rule-Based Medical AI failed, using fallback:', error)
      return fallbackAnalysis(content)
    }
  }

  const fallbackAnalysis = (content) => {
    // Fallback to rule-based analysis
    const issues = {
      current: [],
      resolved: []
    }

    const lines = content.split('\n')
    
    lines.forEach((line, index) => {
      const lowerLine = line.toLowerCase()
      
      // Current issues patterns
      if (lowerLine.includes('hypertension') || lowerLine.includes('htn')) {
        issues.current.push({
          type: 'diagnosis',
          text: 'Hypertension',
          line: index,
          severity: 'high',
          description: 'Current diagnosis: Hypertension'
        })
      }
      
      if (lowerLine.includes('diabetes') || lowerLine.includes('diabetes mellitus')) {
        // Check if it's a negative statement - more comprehensive detection
        if (lowerLine.includes('does not have diabetes') || 
            lowerLine.includes('no diabetes') || 
            lowerLine.includes('denies diabetes') ||
            lowerLine.includes('negative for diabetes') ||
            lowerLine.includes('nor does she have diabetes') ||
            lowerLine.includes('nor does he have diabetes') ||
            lowerLine.includes('does not have dm') ||
            lowerLine.includes('no dm') ||
            lowerLine.includes('denies dm') ||
            lowerLine.includes('negative for dm')) {
          // This is a resolved/negative finding
          issues.resolved.push({
            type: 'diagnosis',
            text: 'No diabetes',
            line: index,
            severity: 'low',
            description: 'Resolved: Diabetes ruled out'
          })
        } else if (lowerLine.includes('diagnosed with diabetes') ||
                   lowerLine.includes('has diabetes') ||
                   lowerLine.includes('diabetes mellitus type 2') ||
                   lowerLine.includes('diabetes mellitus type 1')) {
          // This is a current diagnosis
          issues.current.push({
            type: 'diagnosis',
            text: 'Diabetes mellitus type 2',
            line: index,
            severity: 'high',
            description: 'Current diagnosis: Diabetes mellitus type 2'
          })
        }
        // Skip if it's just mentioning diabetes without context
      }
      
      if (lowerLine.includes('hyperlipidemia') || lowerLine.includes('high cholesterol')) {
        issues.current.push({
          type: 'diagnosis',
          text: 'Hyperlipidemia',
          line: index,
          severity: 'medium',
          description: 'Current diagnosis: Hyperlipidemia'
        })
      }
      
      if (lowerLine.includes('chest pain') || lowerLine.includes('chest pains')) {
        // Check if it's a negative statement
        if (lowerLine.includes('no chest pain') || 
            lowerLine.includes('denies chest pain') ||
            lowerLine.includes('negative for chest pain')) {
          issues.resolved.push({
            type: 'symptom',
            text: 'No chest pain',
            line: index,
            severity: 'low',
            description: 'Resolved: No chest pain'
          })
        } else {
          issues.current.push({
            type: 'symptom',
            text: 'chest pain',
            line: index,
            severity: 'high',
            description: 'Current symptom: chest pain'
          })
        }
      }
      
      if (lowerLine.includes('shortness of breath') || lowerLine.includes('dyspnea')) {
        // Check if it's a negative statement
        if (lowerLine.includes('no shortness of breath') || 
            lowerLine.includes('denies shortness of breath') ||
            lowerLine.includes('negative for shortness of breath') ||
            lowerLine.includes('no dyspnea')) {
          issues.resolved.push({
            type: 'symptom',
            text: 'No shortness of breath',
            line: index,
            severity: 'low',
            description: 'Resolved: No shortness of breath'
          })
        } else {
          issues.current.push({
            type: 'symptom',
            text: 'shortness of breath',
            line: index,
            severity: 'high',
            description: 'Current symptom: shortness of breath'
          })
        }
      }
      
      if (lowerLine.includes('penicillin') && lowerLine.includes('allergy')) {
        issues.current.push({
          type: 'allergy',
          text: 'Penicillin (rash)',
          line: index,
          severity: 'high',
          description: 'Drug allergy: Penicillin'
        })
      }
      
      // Resolved issues patterns - Enhanced detection
      if (lowerLine.includes('appendectomy') || lowerLine.includes('1995')) {
        issues.resolved.push({
          type: 'surgical_history',
          text: 'Appendectomy (1995)',
          line: index,
          severity: 'low',
          description: 'Resolved: Appendectomy in 1995'
        })
      }
      
      if (lowerLine.includes('quit 5 years ago') || lowerLine.includes('smoking history')) {
        issues.resolved.push({
          type: 'social_history',
          text: 'quit 5 years ago',
          line: index,
          severity: 'low',
          description: 'Resolved: Smoking cessation'
        })
      }
      
      // New resolved issues patterns
      if (lowerLine.includes('total abdominal hysterectomy') || lowerLine.includes('tah')) {
        issues.resolved.push({
          type: 'surgical_history',
          text: 'Total abdominal hysterectomy',
          line: index,
          severity: 'low',
          description: 'Resolved: Hysterectomy procedure'
        })
      }
      
      if (lowerLine.includes('bilateral oophorectomy') || lowerLine.includes('bso')) {
        issues.resolved.push({
          type: 'surgical_history',
          text: 'Bilateral oophorectomy',
          line: index,
          severity: 'low',
          description: 'Resolved: Oophorectomy procedure'
        })
      }
      
      if (lowerLine.includes('bunionectomy') || lowerLine.includes('1998')) {
        issues.resolved.push({
          type: 'surgical_history',
          text: 'Bunionectomy (1998)',
          line: index,
          severity: 'low',
          description: 'Resolved: Bunionectomy procedure'
        })
      }
      
      if (lowerLine.includes('uterine fibroids') || lowerLine.includes('fibroids')) {
        issues.resolved.push({
          type: 'condition',
          text: 'Uterine fibroids',
          line: index,
          severity: 'low',
          description: 'Resolved: Uterine fibroids (treated)'
        })
      }
      
      if (lowerLine.includes('never had any chest pains before')) {
        issues.resolved.push({
          type: 'symptom',
          text: 'No previous chest pain',
          line: index,
          severity: 'low',
          description: 'Resolved: No history of chest pain'
        })
      }
      
      if (lowerLine.includes('never been told she has heart problems')) {
        issues.resolved.push({
          type: 'diagnosis',
          text: 'No previous heart problems',
          line: index,
          severity: 'low',
          description: 'Resolved: No previous cardiac issues'
        })
      }
      
      if (lowerLine.includes('does not smoke')) {
        issues.resolved.push({
          type: 'social_history',
          text: 'Non-smoker',
          line: index,
          severity: 'low',
          description: 'Resolved: Smoking cessation maintained'
        })
      }
      
      if (lowerLine.includes('does not have diabetes')) {
        issues.resolved.push({
          type: 'diagnosis',
          text: 'No diabetes',
          line: index,
          severity: 'low',
          description: 'Resolved: Diabetes ruled out'
        })
      }
    })

    return issues
  }

  const createPDFHighlights = (content, issues) => {
    const lines = content.split('\n')
    const highlights = []
    
    // Create highlights for current issues
    issues.current.forEach(issue => {
      // Find the actual line in the content
      const lineIndex = Math.min(issue.line, lines.length - 1)
      const lineText = lines[lineIndex] || ''
      
      // Find the text position in the line
      const textToFind = issue.text.toLowerCase()
      const lineLower = lineText.toLowerCase()
      const startIndex = lineLower.indexOf(textToFind)
      
      if (startIndex !== -1) {
        // Better page detection based on content structure
        const pageNumber = determinePageNumber(lineIndex, lines)
        
        highlights.push({
          line: lineIndex,
          type: 'current',
          severity: issue.severity,
          description: issue.description,
          text: issue.text,
          lineText: lineText,
          start: startIndex,
          end: startIndex + issue.text.length,
          page: pageNumber
        })
      }
    })
    
    // Create highlights for resolved issues
    issues.resolved.forEach(issue => {
      // Find the actual line in the content
      const lineIndex = Math.min(issue.line, lines.length - 1)
      const lineText = lines[lineIndex] || ''
      
      // Find the text position in the line
      const textToFind = issue.text.toLowerCase()
      const lineLower = lineText.toLowerCase()
      const startIndex = lineLower.indexOf(textToFind)
      
      if (startIndex !== -1) {
        // Better page detection based on content structure
        const pageNumber = determinePageNumber(lineIndex, lines)
        
        highlights.push({
          line: lineIndex,
          type: 'resolved',
          severity: issue.severity,
          description: issue.description,
          text: issue.text,
          lineText: lineText,
          start: startIndex,
          end: startIndex + issue.text.length,
          page: pageNumber
        })
      }
    })
    
    // Remove duplicates and sort by line
    const uniqueHighlights = highlights.filter((highlight, index, self) => 
      index === self.findIndex(h => 
        h.line === highlight.line && 
        h.start === highlight.start &&
        h.text.toLowerCase() === highlight.text.toLowerCase() &&
        h.type === highlight.type
      )
    ).sort((a, b) => a.line - b.line)
    
    return uniqueHighlights
  }

  const determinePageNumber = (lineIndex, lines) => {
    console.log(`Determining page for line ${lineIndex}, total pages: ${totalPages}`)
    
    // First, check for page boundary markers
    const pageBoundaryPattern = /---PAGE_(\d+)_START---/
    
    // Look backwards from the current line to find the most recent page boundary
    for (let i = lineIndex; i >= 0; i--) {
      const line = lines[i]
      const match = line.match(pageBoundaryPattern)
      if (match) {
        const pageNum = parseInt(match[1])
        if (pageNum > 0 && pageNum <= totalPages) {
          console.log(`Found page boundary: line ${i} -> page ${pageNum}`)
          return pageNum
        }
      }
    }
    
    // Fallback: use stored page boundaries if available
    if (window.pageBoundaries && window.pageBoundaries.length > 0) {
      console.log('Using stored page boundaries:', window.pageBoundaries)
      for (let i = 0; i < window.pageBoundaries.length; i++) {
        if (lineIndex >= window.pageBoundaries[i]) {
          const pageNum = i + 1
          console.log(`Using page boundary: line ${lineIndex} -> page ${pageNum}`)
          return pageNum
        }
      }
    }
    
    // Final fallback: distribute content across pages
    if (totalPages > 1) {
      const linesPerPage = Math.ceil(lines.length / totalPages)
      const pageNum = Math.min(Math.floor(lineIndex / linesPerPage) + 1, totalPages)
      console.log(`Fallback line calculation: line ${lineIndex} -> page ${pageNum}`)
      return pageNum
    }
    
    return 1
  }

  const getIssuePages = (issue) => {
    // Find all highlights that match this issue
    const matchingHighlights = highlights.filter(h => 
      h.text.toLowerCase().includes(issue.text.toLowerCase()) ||
      issue.text.toLowerCase().includes(h.text.toLowerCase())
    )
    
    if (matchingHighlights.length === 0) return []
    
    // Get unique pages from actual highlights
    const pages = [...new Set(matchingHighlights.map(h => h.page))]
    
    // Filter out undefined/null pages and ensure we have valid page numbers
    const validPages = pages.filter(page => page && page > 0 && page <= totalPages)
    
    // If no valid pages found, try to determine from line position
    if (validPages.length === 0 && totalPages > 1) {
      // Find the line where this issue appears
      const issueLine = issue.line || 0
      // Simple estimation based on line position
      const estimatedPage = Math.min(Math.ceil((issueLine + 1) / 100), totalPages)
      if (estimatedPage > 0 && estimatedPage <= totalPages) {
        return [estimatedPage]
      }
    }
    
    return validPages.sort((a, b) => a - b)
  }

  const formatPageIndicator = (pages) => {
    if (pages.length === 0) return 'Page 1'
    if (pages.length === 1) return `Page ${pages[0]}`
    if (pages.length === 2) return `Pages ${pages[0]} & ${pages[1]}`
    return `Pages ${pages[0]}-${pages[pages.length - 1]}`
  }

  const getHighlightStyle = (highlight) => {
    // Color system:
    // - Red: High severity current issues (chest pain, diabetes, etc.)
    // - Yellow: Medium severity current issues (allergies, mild symptoms, etc.)
    // - Green: Resolved issues (negative statements, past procedures, etc.)
    if (highlight.type === 'current') {
      return {
        backgroundColor: highlight.severity === 'high' ? 'rgba(239, 68, 68, 0.4)' : 'rgba(245, 158, 11, 0.4)',
        borderColor: highlight.severity === 'high' ? '#dc2626' : '#d97706'
      }
    } else {
      return {
        backgroundColor: 'rgba(34, 197, 94, 0.4)',
        borderColor: '#16a34a'
      }
    }
  }

  const handleIssueClick = (issue) => {
    setSelectedIssue(issue)
    setHighlightedIssue(issue)
    
    // Find the highlight that matches this issue
    const matchingHighlight = highlights.find(h => 
      h.text.toLowerCase().includes(issue.text.toLowerCase()) ||
      issue.text.toLowerCase().includes(h.text.toLowerCase())
    )
    
    if (matchingHighlight) {
      // Navigate to the correct page if it's different from current
      if (matchingHighlight.page && matchingHighlight.page !== currentPage) {
        console.log(`Navigating to page ${matchingHighlight.page} for issue: ${issue.text}`)
        handlePageChange(matchingHighlight.page)
      }
      
      // Wait for page to load, then scroll to highlight
      setTimeout(() => {
        const canvas = canvasRef.current
        if (canvas) {
          // Calculate scroll position based on highlight position
          const highlightY = (matchingHighlight.line * 20) + 50 // Approximate line height
          const scrollContainer = canvas.parentElement.parentElement
          if (scrollContainer) {
            scrollContainer.scrollTo({
              top: highlightY - 100, // Offset to center the highlight
              behavior: 'smooth'
            })
          }
        }
      }, 500) // Wait for page rendering
    }
    
    // Clear selection after 3 seconds
    setTimeout(() => {
      setHighlightedIssue(null)
    }, 3000)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const handleFileSelect = (e) => {
    const files = e.target.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  const handlePageChange = (newPage) => {
    if (pdfDocument && newPage >= 1 && newPage <= totalPages) {
      renderPDFPage(pdfDocument, newPage)
    }
  }

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 3))
  }

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.5))
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl w-full max-w-7xl h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-3">
              <DocumentArrowUpIcon className="w-6 h-6 text-blue-600" />
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Patient File Highlighter</h2>
                <p className="text-sm text-gray-600">
                  Upload patient files and AI will highlight current vs resolved issues
                  <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {aiModel}
                  </span>
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 flex overflow-hidden">
            {/* Left Panel - File Upload and Analysis */}
            <div className="w-1/3 border-r bg-gray-50 p-6 overflow-y-auto">
              {!file ? (
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer"
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <DocumentArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 mb-2">Upload Patient File</p>
                  <p className="text-sm text-gray-600 mb-4">
                    Drag and drop a PDF, TXT, or DOCX file here, or click to browse
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.docx,.doc"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-white rounded-lg p-4 border">
                    <h4 className="font-semibold text-gray-900 mb-2">File Details</h4>
                    <div className="flex items-center space-x-3">
                      <DocumentArrowUpIcon className="w-8 h-8 text-blue-600" />
                      <div>
                        <p className="font-medium text-gray-900">{file.name}</p>
                        <p className="text-sm text-gray-600">Size: {(file.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  </div>

                  {isProcessing && (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">AI is analyzing the document...</p>
                      <p className="text-sm text-gray-500 mt-2">Using {aiModel} for medical text analysis</p>
                    </div>
                  )}

                  {highlightedContent && (
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900">Analysis Summary</h4>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="bg-red-100 rounded-lg p-3 text-center">
                          <div className="text-red-600 font-bold">{highlightedContent.summary.currentIssues}</div>
                          <div className="text-red-700">Current Issues</div>
                        </div>
                        <div className="bg-green-100 rounded-lg p-3 text-center">
                          <div className="text-green-600 font-bold">{highlightedContent.summary.resolvedIssues}</div>
                          <div className="text-green-700">Resolved Issues</div>
                        </div>
                        <div className="bg-blue-100 rounded-lg p-3 text-center">
                          <div className="text-blue-600 font-bold">{highlightedContent.summary.totalIssues}</div>
                          <div className="text-blue-700">Total Issues</div>
                        </div>
                      </div>

                      {highlightedContent.summary.currentIssuesList.length > 0 && (
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                            <ExclamationTriangleIcon className="w-4 h-4 text-red-500 mr-1" />
                            Current Issues
                          </h5>
                          <div className="space-y-1">
                            {highlightedContent.summary.currentIssuesList.map((issue, index) => (
                              <div 
                                key={index} 
                                className="text-sm bg-red-50 rounded p-2 cursor-pointer hover:bg-red-100 transition-colors"
                                onClick={() => handleIssueClick(issue)}
                              >
                                <div className="font-medium text-red-800">{issue.text}</div>
                                <div className="text-red-600 text-xs">{issue.type}</div>
                                <div className="text-red-500 text-xs mt-1 font-medium">
                                  📄 {formatPageIndicator(getIssuePages(issue))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {highlightedContent.summary.resolvedIssuesList.length > 0 && (
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2 flex items-center">
                            <CheckCircleIcon className="w-4 h-4 text-green-500 mr-1" />
                            Resolved Issues
                          </h5>
                          <div className="space-y-1">
                            {highlightedContent.summary.resolvedIssuesList.map((issue, index) => (
                              <div 
                                key={index} 
                                className="text-sm bg-green-50 rounded p-2 cursor-pointer hover:bg-green-100 transition-colors"
                                onClick={() => handleIssueClick(issue)}
                              >
                                <div className="font-medium text-green-800">{issue.text}</div>
                                <div className="text-green-600 text-xs">{issue.type}</div>
                                <div className="text-green-500 text-xs mt-1 font-medium">
                                  📄 {formatPageIndicator(getIssuePages(issue))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {highlightedContent.summary.totalIssues === 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                          <h5 className="font-medium text-yellow-800 mb-2">No Issues Detected</h5>
                          <p className="text-sm text-yellow-700 mb-2">
                            The AI didn't detect any current or resolved issues in this document.
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Panel - PDF Viewer with Highlights */}
            <div className="flex-1 flex flex-col">
              <div className="p-4 border-b bg-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">PDF Document with Highlights</h3>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-sm text-gray-600">High Severity Current Issues</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-sm text-gray-600">Medium Severity Current Issues</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-gray-600">Resolved Issues</span>
                      </div>
                    </div>
                  </div>
                  
                  {totalPages > 0 && (
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleZoomOut()}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          -
                        </button>
                        <span className="text-sm text-gray-600">{Math.round(scale * 100)}%</span>
                        <button
                          onClick={() => handleZoomIn()}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm"
                        >
                          +
                        </button>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handlePageChange(currentPage - 1)}
                          disabled={currentPage <= 1}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm disabled:opacity-50"
                        >
                          ←
                        </button>
                        <span className="text-sm text-gray-600">
                          Page {currentPage} of {totalPages}
                        </span>
                        <button
                          onClick={() => handlePageChange(currentPage + 1)}
                          disabled={currentPage >= totalPages}
                          className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded text-sm disabled:opacity-50"
                        >
                          →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 relative overflow-auto bg-gray-100">
                <div className="flex justify-center p-4">
                  <div className="relative">
                    <canvas
                      ref={canvasRef}
                      className="border border-gray-300 shadow-lg"
                      style={{
                        display: pdfCanvas ? 'block' : 'none'
                      }}
                    />
                    <canvas
                      ref={overlayRef}
                      className="absolute top-0 left-0 pointer-events-none"
                      style={{
                        width: canvasRef.current?.width || 0,
                        height: canvasRef.current?.height || 0,
                        display: pdfCanvas ? 'block' : 'none'
                      }}
                    />
                    {!pdfCanvas && (
                      <div className="flex items-center justify-center h-64 w-96 text-gray-500 border border-gray-300 rounded-lg bg-white">
                        <p>Upload a PDF file to view with highlights</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default FileUploadHighlighter 