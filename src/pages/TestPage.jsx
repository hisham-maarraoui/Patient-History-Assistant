import React from 'react'

function TestPage() {
  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">✅ Test Page Working!</h1>
        <p className="text-gray-600 mb-4">If you can see this, the basic React setup is working correctly.</p>
        <div className="space-y-2">
          <p className="text-sm text-gray-500">• React: ✅ Working</p>
          <p className="text-sm text-gray-500">• Tailwind CSS: ✅ Working</p>
          <p className="text-sm text-gray-500">• Vite: ✅ Working</p>
          <p className="text-sm text-gray-500">• Routing: ✅ Working</p>
        </div>
        <a 
          href="/" 
          className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Go to Dashboard
        </a>
      </div>
    </div>
  )
}

export default TestPage 