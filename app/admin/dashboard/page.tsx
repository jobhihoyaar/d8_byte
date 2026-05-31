"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Users, MessageSquare, Crown, Bot, Clock, Bell } from "lucide-react"
import { collection, query, getDocs, where, orderBy, limit } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import Link from "next/link"
import { Activity } from "lucide-react"

interface DashboardStats {
  totalUsers: number
  premiumUsers: number
  activeChats: number
  botInteractions: number
  notifications: number
  lastActive: string
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: true
  }).format(date)
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    premiumUsers: 0,
    activeChats: 0,
    botInteractions: 0,
    notifications: 0,
    lastActive: ""
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardStats()
  }, [])

  const fetchDashboardStats = async () => {
    try {
      // Fetch total users
      const usersRef = collection(db, "users")
      const usersSnapshot = await getDocs(usersRef)
      const totalUsers = usersSnapshot.size

      // Fetch premium users
      const premiumQuery = query(usersRef, where("userType", "==", "premium"))
      const premiumSnapshot = await getDocs(premiumQuery)
      const premiumUsers = premiumSnapshot.size

      // Fetch active chats
      const chatsRef = collection(db, "messages")
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const chatsQuery = query(
        chatsRef,
        where("timestamp", ">=", today),
        orderBy("timestamp", "desc")
      )
      const chatsSnapshot = await getDocs(chatsQuery)
      const activeChats = chatsSnapshot.size

      // Fetch bot interactions
      const botsRef = collection(db, "botInteractions")
      const botsQuery = query(
        botsRef,
        where("timestamp", ">=", today)
      )
      const botsSnapshot = await getDocs(botsQuery)
      const botInteractions = botsSnapshot.size

      // Fetch notifications
      const notificationsRef = collection(db, "notifications")
      const notificationsQuery = query(
        notificationsRef,
        where("read", "==", false),
        limit(100)
      )
      const notificationsSnapshot = await getDocs(notificationsQuery)
      const notifications = notificationsSnapshot.size

      setStats({
        totalUsers,
        premiumUsers,
        activeChats,
        botInteractions,
        notifications,
        lastActive: formatDate(new Date())
      })
      setLoading(false)
    } catch (error) {
      console.error("Error fetching dashboard stats:", error)
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 rounded-lg p-6 hover:bg-white/10 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/60">{label}</p>
          <h3 className="text-2xl font-bold text-white mt-2">{value}</h3>
        </div>
        <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </motion.div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-white/60">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          // Loading skeletons
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white/5 rounded-lg p-6 animate-pulse">
              <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
              <div className="h-8 w-32 bg-white/10 rounded"></div>
            </div>
          ))
        ) : (
          <>
            <StatCard
              icon={Users}
              label="Total Users"
              value={stats.totalUsers.toLocaleString()}
              color="bg-blue-500/20"
            />
            <StatCard
              icon={Crown}
              label="Premium Users"
              value={stats.premiumUsers.toLocaleString()}
              color="bg-yellow-500/20"
            />
            <StatCard
              icon={MessageSquare}
              label="Active Chats Today"
              value={stats.activeChats.toLocaleString()}
              color="bg-green-500/20"
            />
            <StatCard
              icon={Bot}
              label="Bot Interactions"
              value={stats.botInteractions.toLocaleString()}
              color="bg-purple-500/20"
            />
            <StatCard
              icon={Bell}
              label="Unread Notifications"
              value={stats.notifications.toLocaleString()}
              color="bg-red-500/20"
            />
            <StatCard
              icon={Clock}
              label="Last Updated"
              value={stats.lastActive}
              color="bg-indigo-500/20"
            />
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Link href="/admin/premium">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-[#fe3e00] to-[#fe3e00]/80 rounded-lg p-6 cursor-pointer"
          >
            <Crown className="w-8 h-8 text-white mb-4" />
            <h3 className="text-lg font-semibold text-white">Manage Premium Users</h3>
            <p className="text-white/80 mt-1">View and manage premium subscriptions</p>
          </motion.div>
        </Link>

        <Link href="/admin/distribution">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg p-6 cursor-pointer"
          >
            <Users className="w-8 h-8 text-white mb-4" />
            <h3 className="text-lg font-semibold text-white">User Distribution</h3>
            <p className="text-white/80 mt-1">Analyze user demographics and types</p>
          </motion.div>
        </Link>

        <Link href="/admin/engagement">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="bg-gradient-to-br from-green-600 to-green-800 rounded-lg p-6 cursor-pointer"
          >
            <Activity className="w-8 h-8 text-white mb-4" />
            <h3 className="text-lg font-semibold text-white">Engagement Metrics</h3>
            <p className="text-white/80 mt-1">Monitor user activity and engagement</p>
          </motion.div>
        </Link>
      </div>
    </div>
  )
} 