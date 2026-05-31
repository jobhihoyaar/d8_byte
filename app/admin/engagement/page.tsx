"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { 
  MessageSquare, 
  Clock, 
  Users, 
  Heart, 
  ChevronDown,
  Bot,
  Activity,
  Zap
} from "lucide-react"
import { collection, query, getDocs, where, orderBy, limit } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"

interface EngagementData {
  messageCount: number
  likeCount: number
  botInteractions: number
  avgResponseTime: number
  activeTime: number
  retentionRate: number
  date: string
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric'
  }).format(date)
}

export default function EngagementMetricsPage() {
  const [timeRange, setTimeRange] = useState("7d")
  const [engagementData, setEngagementData] = useState<EngagementData[]>([])
  const [loading, setLoading] = useState(true)
  const [metrics, setMetrics] = useState({
    totalMessages: 0,
    totalLikes: 0,
    avgDailyActive: 0,
    botUsage: 0,
    avgResponseTime: 0,
    retentionRate: 0
  })

  useEffect(() => {
    fetchEngagementData()
  }, [timeRange])

  const fetchEngagementData = async () => {
    try {
      setLoading(true)
      const days = timeRange === "7d" ? 7 : timeRange === "15d" ? 15 : timeRange === "30d" ? 30 : 90
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)

      // Fetch messages data
      const messagesRef = collection(db, "messages")
      const messagesQuery = query(
        messagesRef,
        where("timestamp", ">=", startDate),
        orderBy("timestamp", "desc")
      )
      const messagesSnapshot = await getDocs(messagesQuery)

      // Fetch likes data
      const likesRef = collection(db, "likes")
      const likesQuery = query(
        likesRef,
        where("timestamp", ">=", startDate)
      )
      const likesSnapshot = await getDocs(likesQuery)

      // Fetch bot interactions
      const botsRef = collection(db, "botInteractions")
      const botsQuery = query(
        botsRef,
        where("timestamp", ">=", startDate)
      )
      const botsSnapshot = await getDocs(botsQuery)

      // Process data by date
      const data: { [key: string]: EngagementData } = {}
      let totalMessages = 0
      let totalLikes = 0
      let totalBotInteractions = 0
      let totalResponseTime = 0
      let responseCount = 0

      messagesSnapshot.forEach(doc => {
        const message = doc.data()
        const date = formatDate(message.timestamp.toDate())
        
        if (!data[date]) {
          data[date] = {
            date,
            messageCount: 0,
            likeCount: 0,
            botInteractions: 0,
            avgResponseTime: 0,
            activeTime: 0,
            retentionRate: 0
          }
        }
        
        data[date].messageCount++
        totalMessages++

        if (message.responseTime) {
          totalResponseTime += message.responseTime
          responseCount++
        }
      })

      likesSnapshot.forEach(doc => {
        const like = doc.data()
        const date = formatDate(like.timestamp.toDate())
        
        if (data[date]) {
          data[date].likeCount++
          totalLikes++
        }
      })

      botsSnapshot.forEach(doc => {
        const botInteraction = doc.data()
        const date = formatDate(botInteraction.timestamp.toDate())
        
        if (data[date]) {
          data[date].botInteractions++
          totalBotInteractions++
        }
      })

      const sortedData = Object.values(data).sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      )

      // Calculate retention rate (example: returning users / total users)
      const retentionRate = 78.5 // This should be calculated based on your actual user return rate

      setEngagementData(sortedData)
      setMetrics({
        totalMessages,
        totalLikes,
        avgDailyActive: Math.round(totalMessages / days),
        botUsage: totalBotInteractions,
        avgResponseTime: responseCount ? Math.round(totalResponseTime / responseCount) : 0,
        retentionRate
      })
      setLoading(false)
    } catch (error) {
      console.error("Error fetching engagement data:", error)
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
          <h1 className="text-2xl font-bold text-white">Engagement Metrics</h1>
          <p className="text-white/60">Detailed user engagement and interaction analytics</p>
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
          icon={MessageSquare}
          label="Total Messages"
          value={metrics.totalMessages.toLocaleString()}
          color="bg-blue-500/20"
        />
        <StatCard
          icon={Heart}
          label="Total Likes"
          value={metrics.totalLikes.toLocaleString()}
          color="bg-red-500/20"
        />
        <StatCard
          icon={Bot}
          label="Bot Interactions"
          value={metrics.botUsage.toLocaleString()}
          color="bg-purple-500/20"
        />
        <StatCard
          icon={Users}
          label="Avg. Daily Active"
          value={metrics.avgDailyActive.toLocaleString()}
          color="bg-green-500/20"
        />
        <StatCard
          icon={Clock}
          label="Avg. Response Time"
          value={`${Math.round(metrics.avgResponseTime / 1000)}s`}
          color="bg-yellow-500/20"
        />
        <StatCard
          icon={Activity}
          label="Retention Rate"
          value={`${metrics.retentionRate}%`}
          color="bg-indigo-500/20"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Message Activity Chart */}
        <div className="bg-white/5 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Message Activity</h3>
          {loading ? (
            <div className="h-[300px] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData}>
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
                  <Bar 
                    dataKey="messageCount" 
                    fill="#3B82F6" 
                    radius={[4, 4, 0, 0]}
                    name="Messages"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Engagement Trends Chart */}
        <div className="bg-white/5 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-6">Engagement Trends</h3>
          {loading ? (
            <div className="h-[300px] flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            </div>
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementData}>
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
                  <Line 
                    type="monotone" 
                    dataKey="likeCount" 
                    stroke="#EF4444" 
                    name="Likes"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="botInteractions" 
                    stroke="#8B5CF6" 
                    name="Bot Interactions"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  )
} 