"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Crown, Search, Filter, Plus, MoreVertical, Star, Calendar, ArrowUpRight } from "lucide-react"
import { collection, query, where, getDocs, updateDoc, doc } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"

interface PremiumUser {
  id: string
  name: string
  email: string
  subscriptionStart: string
  subscriptionEnd: string
  plan: string
  status: "active" | "expired" | "trial"
  lastActive: string
}

export default function PremiumUsersPage() {
  const [users, setUsers] = useState<PremiumUser[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<string>("all")

  useEffect(() => {
    fetchPremiumUsers()
  }, [])

  const fetchPremiumUsers = async () => {
    try {
      const usersRef = collection(db, "users")
      const q = query(usersRef, where("userType", "==", "premium"))
      const querySnapshot = await getDocs(q)
      
      const premiumUsers: PremiumUser[] = []
      querySnapshot.forEach((doc) => {
        const data = doc.data()
        premiumUsers.push({
          id: doc.id,
          name: data.name || "Unknown",
          email: data.email || "",
          subscriptionStart: data.subscriptionStart || "",
          subscriptionEnd: data.subscriptionEnd || "",
          plan: data.plan || "Basic Premium",
          status: data.status || "active",
          lastActive: data.lastActive || ""
        })
      })
      
      setUsers(premiumUsers)
      setLoading(false)
    } catch (error) {
      console.error("Error fetching premium users:", error)
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterStatus === "all" || user.status === filterStatus
    return matchesSearch && matchesFilter
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500"
      case "expired":
        return "bg-red-500/10 text-red-500"
      case "trial":
        return "bg-blue-500/10 text-blue-500"
      default:
        return "bg-gray-500/10 text-gray-500"
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Premium Users</h1>
          <p className="text-white/60">Manage and monitor premium user subscriptions</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 bg-[#fe3e00] text-white rounded-lg flex items-center gap-2 hover:bg-[#fe3e00]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Premium User
        </motion.button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search premium users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
          />
        </div>
        <div className="relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="trial">Trial</option>
          </select>
          <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          // Loading skeletons
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white/5 rounded-lg p-6 animate-pulse">
              <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
              <div className="h-4 w-32 bg-white/10 rounded mb-2"></div>
              <div className="h-4 w-20 bg-white/10 rounded"></div>
            </div>
          ))
        ) : filteredUsers.length > 0 ? (
          filteredUsers.map((user) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="group bg-white/5 rounded-lg p-6 hover:bg-white/10 transition-colors relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4">
                <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <MoreVertical className="w-4 h-4 text-white/60" />
                </button>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-[#fe3e00]/10 flex items-center justify-center flex-shrink-0">
                  <Crown className="w-5 h-5 text-[#fe3e00]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-white truncate">{user.name}</h3>
                  <p className="text-white/60 truncate">{user.email}</p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white/60">
                    <Star className="w-4 h-4" />
                    <span>{user.plan}</span>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-white/60">
                    <Calendar className="w-4 h-4" />
                    <span>Expires: {new Date(user.subscriptionEnd).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 pt-4 border-t border-white/10"
              >
                <button className="w-full px-4 py-2 bg-white/5 text-white rounded-lg flex items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <ArrowUpRight className="w-4 h-4" />
                  View Details
                </button>
              </motion.div>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full flex items-center justify-center py-12 text-white/60">
            No premium users found
          </div>
        )}
      </div>
    </div>
  )
} 