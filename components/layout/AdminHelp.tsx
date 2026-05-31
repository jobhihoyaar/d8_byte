"use client"

import { useState, useRef, useEffect } from "react"
import { HelpCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export function AdminHelp() {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleNavigation = (path: string) => {
    router.push(path)
    setIsOpen(false)
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg hover:bg-white/10 transition-colors"
      >
        <HelpCircle className="w-5 h-5 text-white/60 hover:text-white" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-[#1a1a1a] rounded-lg shadow-lg ring-1 ring-black/5 divide-y divide-white/10 z-50">
          <div className="p-4">
            <h3 className="text-sm font-medium text-white mb-4">Admin Panel Help</h3>
            <div className="space-y-3">
              <div 
                onClick={() => handleNavigation("/admin/users")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Users Management</h4>
                <p className="text-xs text-white/60 mt-1">
                  Manage user accounts, permissions, and access levels
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/mbti-tests")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">MBTI Tests</h4>
                <p className="text-xs text-white/60 mt-1">
                  View and manage MBTI test results and analytics
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/messages")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Messages</h4>
                <p className="text-xs text-white/60 mt-1">
                  Monitor and manage user messages and conversations
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/reports")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Reports</h4>
                <p className="text-xs text-white/60 mt-1">
                  Handle user reports and moderation requests
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/data")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Data Management</h4>
                <p className="text-xs text-white/60 mt-1">
                  Manage application data and collections
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/announcements")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Announcements</h4>
                <p className="text-xs text-white/60 mt-1">
                  Create and manage system-wide announcements
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/security")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Security</h4>
                <p className="text-xs text-white/60 mt-1">
                  Configure security settings and access controls
                </p>
              </div>

              <div 
                onClick={() => handleNavigation("/admin/settings")}
                className="p-3 rounded-lg hover:bg-white/10 cursor-pointer transition-colors"
              >
                <h4 className="text-sm font-medium text-white">Settings</h4>
                <p className="text-xs text-white/60 mt-1">
                  Configure application settings and preferences
                </p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white/5">
            <p className="text-xs text-white/60">
              Need more help? Contact support at{" "}
              <a href="mailto:support@d8byte.com" className="text-[#fe3e00] hover:underline">
                support@d8byte.com
              </a>
            </p>
          </div>
        </div>
      )}
    </div>
  )
} 