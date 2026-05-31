"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Bell, Search, ChevronDown, User, LogOut } from "lucide-react"
import { signOut } from "firebase/auth"
import { auth, firestore } from "@/lib/firebaseConfig"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { doc, getDoc } from "firebase/firestore"

interface AdminData {
  displayName: string
  email: string
  role: string
}

export default function AdminNavbar() {
  const [notifications, setNotifications] = useState([])
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [adminData, setAdminData] = useState<AdminData | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchAdminData = async () => {
      const user = auth.currentUser
      if (!user) return

      try {
        const adminDoc = await getDoc(doc(firestore, 'users', user.uid))
        if (adminDoc.exists()) {
          setAdminData(adminDoc.data() as AdminData)
        }
      } catch (error) {
        console.error('Error fetching admin data:', error)
      }
    }

    fetchAdminData()
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push("/admin/login")
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  return (
    <nav className="bg-black border-b border-white/10">
      <div className="px-6 py-3 flex items-center justify-between">
        {/* Left side - Logo */}
        <Link href="/admin/dashboard" className="flex-shrink-0">
          <div className="flex flex-row items-center">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl">d8</h6>
            <h6 className="text-white text-2xl">byte</h6>
          </div>
        </Link>

        {/* Middle - Search Bar */}
        <div className="flex-grow mx-8 max-w-4xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-white/40" />
            <input
              type="text"
              placeholder="Search users, reports, or settings..."
              className="w-full bg-white/5 text-white placeholder-white/40 pl-12 pr-4 py-2 rounded-md border border-white/10 focus:outline-none focus:border-white/20"
            />
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors relative"
          >
            <Bell className="w-5 h-5 text-white/60" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#fe3e00] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                {notifications.length}
              </span>
            )}
          </motion.button>

          {/* Admin Profile */}
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 hover:bg-white/5 rounded-lg px-3 py-1.5 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-[#fe3e00] flex items-center justify-center text-white font-medium">
                  {adminData?.displayName?.[0]?.toUpperCase() || 'A'}
                </div>
                <div className="text-left">
                  <div className="text-white text-sm font-medium">{adminData?.displayName || 'Admin'}</div>
                  <div className="text-white/60 text-xs">{adminData?.role || 'Administrator'}</div>
                </div>
                <ChevronDown className="w-4 h-4 text-white/60" />
              </div>
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-[#1a1a1a] rounded-lg shadow-lg border border-white/10 py-1 z-50">
                <Link
                  href="/admin/profile"
                  className="flex items-center gap-2 px-4 py-2 text-white/60 hover:bg-white/5 transition-colors"
                  onClick={() => setIsDropdownOpen(false)}
                >
                  <User className="w-4 h-4" />
                  <span>Profile</span>
                </Link>
                <button
                  onClick={() => {
                    setIsDropdownOpen(false)
                    handleLogout()
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-white/60 hover:bg-white/5 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
} 