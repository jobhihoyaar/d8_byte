"use client"

import { useState, useRef, useEffect } from "react"
import { Bell, User, LogOut, Search, Check } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { auth } from "@/lib/firebaseConfig"
import { signOut } from "firebase/auth"
import { useAdminNotifications } from "@/hooks/useAdminNotifications"
import { collection, query, where, getDocs } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"

export function AdminNavbar() {
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [showSearchResults, setShowSearchResults] = useState(false)
  const router = useRouter()
  const notificationsRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useAdminNotifications()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false)
      }
    }

    function handleScroll() {
      setShowNotifications(false)
      setShowProfile(false)
      setShowSearchResults(false)
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("scroll", handleScroll)

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("scroll", handleScroll)
    }
  }, [])

  const handleSearch = async (searchTerm: string) => {
    if (searchTerm.trim() === "") {
      setSearchResults([])
      setShowSearchResults(false)
      return
    }

    try {
      // Search in users collection
      const usersRef = collection(db, "users")
      const usersQuery = query(
        usersRef,
        where("displayName", ">=", searchTerm),
        where("displayName", "<=", searchTerm + "\uf8ff")
      )
      const usersSnapshot = await getDocs(usersQuery)
      const users = usersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'user'
      }))

      // Search in subscriptions collection
      const subsRef = collection(db, "subscriptions")
      const subsQuery = query(
        subsRef,
        where("userName", ">=", searchTerm),
        where("userName", "<=", searchTerm + "\uf8ff")
      )
      const subsSnapshot = await getDocs(subsQuery)
      const subscriptions = subsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        type: 'subscription'
      }))

      setSearchResults([...users, ...subscriptions])
      setShowSearchResults(true)
    } catch (error) {
      console.error("Error searching:", error)
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push("/login")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return '⚠️'
      case 'error':
        return '❌'
      case 'success':
        return '✅'
      case 'subscription':
        return '💰'
      case 'profile':
        return '👤'
      default:
        return 'ℹ️'
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-500'
      case 'error':
        return 'bg-red-500/10 text-red-500'
      case 'success':
        return 'bg-green-500/10 text-green-500'
      case 'subscription':
        return 'bg-purple-500/10 text-purple-500'
      case 'profile':
        return 'bg-blue-500/10 text-blue-500'
      default:
        return 'bg-blue-500/10 text-blue-500'
    }
  }

  return (
    <nav className="sticky top-0 z-50 bg-black/95 backdrop-blur-lg border-b border-white/10">
      <div className="px-4 md:px-6 h-16">
        <div className="flex items-center justify-between h-full gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <h6 className="text-white p-2 bg-[#fe3e00] text-2xl">d8</h6>
            <h6 className="text-white text-2xl">byte</h6>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 relative" ref={searchRef}>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search users, reports, or settings..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  handleSearch(e.target.value)
                }}
                onFocus={() => setShowSearchResults(true)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] text-white placeholder-white/40 transition-colors"
              />
            </div>

            {/* Search Results */}
            <AnimatePresence>
              {showSearchResults && searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-[#1a1a1a] rounded-lg shadow-lg ring-1 ring-black/5 divide-y divide-white/10 max-h-96 overflow-y-auto"
                >
                  {searchResults.map((result) => (
                    <div
                      key={result.id}
                      className="p-3 hover:bg-white/5 cursor-pointer transition-colors"
                      onClick={() => {
                        if (result.type === 'user') {
                          router.push(`/admin/users/${result.id}`)
                        } else {
                          router.push(`/admin/subscriptions/${result.id}`)
                        }
                        setShowSearchResults(false)
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          result.type === 'user' ? 'bg-blue-500/10 text-blue-500' : 'bg-purple-500/10 text-purple-500'
                        }`}>
                          {result.type === 'user' ? '👤' : '💰'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{result.displayName || result.userName}</p>
                          <p className="text-xs text-white/60">{result.type === 'user' ? 'User' : 'Subscription'}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors relative"
              >
                <Bell className="w-5 h-5 text-white/60 hover:text-white" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                )}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="absolute right-0 mt-2 w-80 bg-[#1a1a1a] rounded-lg shadow-lg ring-1 ring-black/5 divide-y divide-white/10"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-medium text-white">Notifications</h3>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllAsRead}
                            className="text-xs text-white/60 hover:text-white transition-colors"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                          notifications.map((notification) => (
                            <div
                              key={notification.id}
                              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                                !notification.read ? 'bg-white/5' : ''
                              }`}
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getNotificationColor(notification.type)}`}>
                                {getNotificationIcon(notification.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-white truncate">{notification.title}</p>
                                <p className="text-xs text-white/60 mt-1">{notification.description}</p>
                                <p className="text-xs text-white/40 mt-1">
                                  {new Date(notification.createdAt.toDate()).toLocaleString()}
                                </p>
                              </div>
                              {!notification.read && (
                                <button
                                  onClick={() => markAsRead(notification.id)}
                                  className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                                >
                                  <Check className="w-4 h-4 text-white/60" />
                                </button>
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-white/60 text-center py-4">
                            No new notifications
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#fe3e00] flex items-center justify-center">
                  <span className="text-sm font-medium text-white">A</span>
                </div>
                <span className="text-sm font-medium text-white">Admin</span>
              </button>

              <AnimatePresence>
                {showProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20 }}
                    className="absolute right-0 mt-2 w-56 bg-[#1a1a1a] rounded-lg shadow-lg ring-1 ring-black/5 divide-y divide-white/10"
                  >
                    <div className="p-2">
                      <div className="px-3 py-2 text-sm text-white/60">
                        Signed in as<br />
                        <span className="text-white font-medium">admin@d8byte.com</span>
                      </div>
                      <div className="h-px bg-white/10 my-1" />
                      <button
                        onClick={() => router.push("/admin/profile")}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-white hover:bg-white/10 rounded-md transition-colors"
                      >
                        <User className="w-4 h-4" />
                        Profile
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-md transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </nav>
  )
} 