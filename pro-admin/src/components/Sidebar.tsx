import React from 'react'
import { Link, NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Home, 
  Users, 
  Calendar, 
  DollarSign, 
  Settings,
  LogOut,
  Building2
} from 'lucide-react'

interface SidebarProps {
  onLogout?: () => void
}

const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const navItems = [
    {
      path: '/',
      icon: LayoutDashboard,
      label: 'Overview',
      exact: true
    },
    {
      path: '/properties',
      icon: Home,
      label: 'Properties'
    },
    {
      path: '/users',
      icon: Users,
      label: 'Users'
    },
    {
      path: '/bookings',
      icon: Calendar,
      label: 'Bookings'
    },
    {
      path: '/revenue',
      icon: DollarSign,
      label: 'Revenue'
    }
  ]

  return (
    <div className="bg-white shadow-lg h-screen w-64 fixed left-0 top-0 z-30">
      {/* Logo Section */}
      <div className="p-6 border-b border-gray-200">
        <Link to="/" reloadDocument className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">LUCA HOMES</h1>
            <p className="text-sm text-gray-500">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4">
        <div className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.exact}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            )
          })}
        </div>
      </nav>

      {/* Bottom Section */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        <div className="space-y-2">
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </NavLink>
          
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 text-red-600 hover:bg-red-50 w-full text-left"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default Sidebar