"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Activity, Users, MessageSquare, Clock, Calendar, ChevronDown } from "lucide-react"
import { collection, query, where, getDocs, orderBy, limit, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

interface ActivityData {
  date: string
  activeUsers: number
  messages: number
  avgSessionTime: number
}

export default function UserActivityPage() {
  const [timeRange, setTimeRange] = useState("7d")
  const [activityData, setActivityData] = useState<ActivityData[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalActiveUsers: 0,
    totalMessages: 0,
    avgSessionTime: 0
  })

  useEffect(() => {
    fetchActivityData()
  }, [timeRange])

  const fetchActivityData = async () => {
    try {
      setLoading(true)
      const days = timeRange === "7d" ? 7 : timeRange === "15d" ? 15 : timeRange === "30d" ? 30 : 90
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      // Fetch user activity
      const activityRef = collection(db, "userActivity")
      const q = query(
        activityRef,
        where("timestamp", ">=", startDate),
        orderBy("timestamp", "desc")
      )
      const snapshot = await getDocs(q)

      const data: { [key: string]: ActivityData } = {}
      let totalUsers = 0
      let totalMessages = 0
      let totalSessionTime = 0

      snapshot.forEach((doc) => {
        const activity = doc.data()
        const date = new Date(activity.timestamp.toDate()).toLocaleDateString()
        
        if (!data[date]) {
          data[date] = {
            date,
            activeUsers: 0,
            messages: 0,
            avgSessionTime: 0
          }
        }

        data[date].activeUsers += 1
        data[date].messages += activity.messageCount || 0
        data[date].avgSessionTime += activity.sessionTime || 0

        totalUsers += 1
        totalMessages += activity.messageCount || 0
        totalSessionTime += activity.sessionTime || 0
      })

      const sortedData = Object.values(data).sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      )

      setActivityData(sortedData)
      setStats({
        totalActiveUsers: totalUsers,
        totalMessages: totalMessages,
        avgSessionTime: totalUsers ? Math.round(totalSessionTime / totalUsers) : 0
      })
      setLoading(false)
    } catch (error) {
      console.error("Error fetching activity data:", error)
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, label, value, color }: any) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 rounded-lg p-6"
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">User Activity</h1>
          <p className="text-white/60">Monitor user engagement and activity metrics</p>
        </div>
        <div className="relative">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="appearance-none pl-4 pr-10 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] transition-colors"
          >
            <option value="7d">Last 7 days</option>
            <option value="15d">Last 15 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={Users}
          label="Active Users"
          value={stats.totalActiveUsers}
          color="bg-blue-500/20"
        />
        <StatCard
          icon={MessageSquare}
          label="Total Messages"
          value={stats.totalMessages}
          color="bg-green-500/20"
        />
        <StatCard
          icon={Clock}
          label="Avg. Session Time"
          value={`${Math.round(stats.avgSessionTime / 60)} min`}
          color="bg-orange-500/20"
        />
      </div>

      {/* Activity Chart */}
      <div className="bg-white/5 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-6">Activity Overview</h3>
        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        ) : (
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={activityData}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="activeUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="messages" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                <XAxis 
                  dataKey="date" 
                  stroke="#ffffff60"
                  tick={{ fill: '#ffffff60' }}
                />
                <YAxis 
                  stroke="#ffffff60"
                  tick={{ fill: '#ffffff60' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1f2937',
                    border: 'none',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="activeUsers"
                  stroke="#3B82F6"
                  fillOpacity={1}
                  fill="url(#activeUsers)"
                  name="Active Users"
                />
                <Area
                  type="monotone"
                  dataKey="messages"
                  stroke="#10B981"
                  fillOpacity={1}
                  fill="url(#messages)"
                  name="Messages"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
} 