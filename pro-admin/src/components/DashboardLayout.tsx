import React, { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import TopNavigation from './TopNavigation'

const DashboardLayout: React.FC = () => {
  const navigate = useNavigate()
  const [showHelp, setShowHelp] = useState(false)
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-violet-950 relative">
      {/* Sophisticated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {/* Ambient Light Effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl"></div>
        
        {/* Subtle Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.03)_1px,transparent_1px)] bg-[size:72px_72px]"></div>
        
        {/* Radial Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(15,23,42,0.4)_100%)]"></div>
      </div>

      <TopNavigation />
      
      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_20px_70px_-15px_rgba(0,0,0,0.3)] border border-white/20 min-h-[calc(100vh-8rem)] p-8 relative overflow-hidden">
          {/* Subtle Top Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-violet-500 via-emerald-500 to-amber-500"></div>
          
          {/* Content */}
          <Outlet />
        </div>
      </main>

      {/* Premium Floating Action Buttons */}
      <div className="fixed bottom-8 right-8 z-40">
        <div className="flex flex-col space-y-3">
          {/* Quick Add Button */}
          <button
            onClick={() => navigate('/properties?new=1')}
            className="group relative w-16 h-16 bg-gradient-to-br from-blue-600 to-violet-600 rounded-2xl shadow-[0_8px_30px_rgb(79,70,229,0.4)] hover:shadow-[0_12px_40px_rgb(79,70,229,0.5)] transform hover:scale-105 transition-all duration-300 flex items-center justify-center overflow-hidden"
          >
            {/* Shimmer Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
            
            <svg className="w-7 h-7 text-white relative z-10 group-hover:rotate-180 transition-transform duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            
            {/* Glow on Hover */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-400 to-violet-400 opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-300"></div>
          </button>
          
          {/* Help Button */}
          <button
            onClick={() => setShowHelp(true)}
            className="group relative w-14 h-14 bg-slate-800/80 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center border border-slate-700/50 hover:border-slate-600/50"
          >
            <svg className="w-6 h-6 text-slate-300 group-hover:text-white transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Premium Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-50 to-white rounded-3xl max-w-xl w-full shadow-[0_25px_80px_-15px_rgba(0,0,0,0.5)] border border-slate-200/60 overflow-hidden transform scale-100 animate-in">
            {/* Header with Gradient */}
            <div className="relative px-8 py-6 bg-gradient-to-r from-blue-600 via-violet-600 to-emerald-600">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="relative flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    How Can We Help?
                  </h2>
                  <p className="text-blue-100 text-sm">Quick guide to get you started</p>
                </div>
                <button
                  onClick={() => setShowHelp(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 group"
                  aria-label="Close help"
                >
                  <svg className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-6">
              <div className="flex items-start space-x-4 group">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-1">Add New Property</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Click the plus button to add a new property listing. Upload high-quality photos, set competitive prices, and manage availability status.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 group">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-violet-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-1">Image Management</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    If images don't appear, verify that your property has valid image URLs or upload new images directly through the property form.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4 group">
                <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900 mb-1">Need More Help?</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Our support team is here for you. Contact us at{' '}
                    <a href="mailto:support@lucahomes.com" className="font-semibold text-violet-600 hover:text-violet-700 transition-colors underline decoration-violet-300">
                      support@lucahomes.com
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-5 bg-slate-50/80 border-t border-slate-200/60 flex justify-end">
              <button
                onClick={() => setShowHelp(false)}
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-xl hover:from-blue-700 hover:to-violet-700 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl font-semibold"
              >
                Got it, thanks!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DashboardLayout