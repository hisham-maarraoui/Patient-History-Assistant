import React from 'react'
import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  HomeIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  ClockIcon,
  UserIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  ChatBubbleLeftRightIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'

function Sidebar() {
  const navigation = [
    {
      name: 'Dashboard',
      href: '/',
      icon: HomeIcon,
      description: 'Overview of patients and department status'
    },
    {
      name: 'Patient Management',
      href: '/patients',
      icon: UserGroupIcon,
      description: 'Manage patient assignments and care'
    },
    {
      name: 'Patient Flashcards',
      href: '/flashcards',
      icon: DocumentTextIcon,
      description: 'Quick patient overview for rounds'
    },
    {
      name: 'Task Management',
      href: '/tasks',
      icon: CheckCircleIcon,
      description: 'Manage tasks and to-do items'
    },
    {
      name: 'Room Management',
      href: '/rooms',
      icon: BuildingOfficeIcon,
      description: 'Track room status and patient locations'
    },
    {
      name: 'Shift Management',
      href: '/shifts',
      icon: ClockIcon,
      description: 'Optimize doctor schedules and assignments'
    },
    {
      name: 'Care Coordination',
      href: '/care-coordination',
      icon: ChatBubbleLeftRightIcon,
      description: 'Patient handoffs and care plans'
    },
    {
      name: 'Doctor Directory',
      href: '/doctors',
      icon: UserIcon,
      description: 'View all healthcare providers'
    }
  ]

  const quickActions = [
    {
      name: 'Patient Reports',
      href: '/reports',
      icon: ChartBarIcon
    },
    {
      name: 'Emergency Alerts',
      href: '/alerts',
      icon: ExclamationTriangleIcon
    }
  ]

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed" style={{ top: '64px', bottom: '0', left: '0' }}>
      <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                    isActive
                      ? 'bg-healthcare-50 text-healthcare-700 border-r-2 border-healthcare-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        isActive ? 'text-healthcare-600' : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium">{item.name}</div>
                      <div className="text-xs text-gray-500 mt-0.5">{item.description}</div>
                    </div>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Quick Actions */}
        <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
          <div className="w-full">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Quick Actions
            </h3>
            <div className="space-y-2">
              {quickActions.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className="group flex items-center px-2 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50 hover:text-gray-900 transition-colors duration-200"
                >
                  <item.icon
                    className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-gray-500"
                    aria-hidden="true"
                  />
                  {item.name}
                </NavLink>
              ))}
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="flex-shrink-0 p-4 bg-red-50 border-t border-red-100">
          <div className="text-center">
            <h3 className="text-xs font-semibold text-red-700 uppercase tracking-wider mb-1">
              Emergency
            </h3>
            <p className="text-xs text-red-600 mb-2">
              For medical emergencies, call 911 immediately
            </p>
            <button className="w-full bg-red-600 hover:bg-red-700 text-white text-xs font-medium py-2 px-3 rounded-md transition-colors duration-200">
              Call 911
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sidebar 