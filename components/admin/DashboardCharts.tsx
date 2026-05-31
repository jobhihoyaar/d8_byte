"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, RadialBarChart, RadialBar } from "recharts"
import { collection, query, where, getDocs, orderBy, limit, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { motion } from "framer-motion"

const COLORS = {
  primary: '#FE3E00',
  secondary: '#00C49F',
  accent: '#FFBB28',
  warning: '#FF8042',
  info: '#0088FE',
  success: '#00C853',
  error: '#FF1744'
}

interface ActivityData {
  date: string
  activities: number
  messages: number
  newUsers: number
}

interface UserTypeData {
  name: string
  value: number
  fill: string
}

interface MessageData {
  hour: string
  count: number
}

interface BotUsageData {
  name: string
  usage: number
}

export function DashboardCharts() {
  const [userActivityData, setUserActivityData] = useState<ActivityData[]>([])
  const [userTypeData, setUserTypeData] = useState<UserTypeData[]>([])
  const [messageData, setMessageData] = useState<MessageData[]>([])
  const [botUsageData, setBotUsageData] = useState<BotUsageData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        // Initialize last 7 days data structure
        const last7Days: ActivityData[] = []
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        sevenDaysAgo.setHours(0, 0, 0, 0)

        // Create array of last 7 days
        for (let i = 0; i < 7; i++) {
          const date = new Date()
          date.setDate(date.getDate() - i)
          date.setHours(0, 0, 0, 0)
          last7Days.unshift({
            date: date.toLocaleDateString(),
            activities: 0,
            messages: 0,
            newUsers: 0
          })
        }
        
        // Fetch activities
        const activityQuery = query(
          collection(db, "activity"),
          where("timestamp", ">=", Timestamp.fromDate(sevenDaysAgo)),
          orderBy("timestamp", "desc")
        )
        
        const activitySnapshot = await getDocs(activityQuery)
        activitySnapshot.forEach(doc => {
          const timestamp = doc.data().timestamp.toDate()
          const dateStr = timestamp.toLocaleDateString()
          const dayData = last7Days.find(day => day.date === dateStr)
          if (dayData) {
            dayData.activities++
          }
        })

        // Fetch messages
        const messagesQuery = query(
          collection(db, "messages"),
          where("timestamp", ">=", Timestamp.fromDate(sevenDaysAgo)),
          orderBy("timestamp", "desc")
        )
        
        const messagesSnapshot = await getDocs(messagesQuery)
        messagesSnapshot.forEach(doc => {
          const timestamp = doc.data().timestamp.toDate()
          const dateStr = timestamp.toLocaleDateString()
          const dayData = last7Days.find(day => day.date === dateStr)
          if (dayData) {
            dayData.messages++
          }
        })

        // Fetch new users
        const newUsersQuery = query(
          collection(db, "users"),
          where("createdAt", ">=", Timestamp.fromDate(sevenDaysAgo)),
          orderBy("createdAt", "desc")
        )
        
        const newUsersSnapshot = await getDocs(newUsersQuery)
        newUsersSnapshot.forEach(doc => {
          const timestamp = doc.data().createdAt.toDate()
          const dateStr = timestamp.toLocaleDateString()
          const dayData = last7Days.find(day => day.date === dateStr)
          if (dayData) {
            dayData.newUsers++
          }
        })

        setUserActivityData(last7Days)

        // Fetch user types data
        const usersQuery = query(collection(db, "users"))
        const usersSnapshot = await getDocs(usersQuery)
        
        const userTypes = {
          premium: 0,
          regular: 0,
          inactive: 0,
          new: 0,
          verified: 0
        }

        const now = new Date()
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

        usersSnapshot.forEach(doc => {
          const userData = doc.data()
          const lastActive = userData.lastActive?.toDate()
          const createdAt = userData.createdAt?.toDate()

          if (createdAt && createdAt > oneDayAgo) {
            userTypes.new++
          } else if (userData.isPremium) {
            userTypes.premium++
          } else if (userData.isVerified) {
            userTypes.verified++
          } else if (lastActive && lastActive < thirtyDaysAgo) {
            userTypes.inactive++
          } else {
            userTypes.regular++
          }
        })

        const userTypeChartData = Object.entries(userTypes)
          .filter(([_, value]) => value > 0) // Only show categories with values
          .map(([type, value]) => ({
            name: type.charAt(0).toUpperCase() + type.slice(1),
            value,
            fill: Object.values(COLORS)[Object.keys(userTypes).indexOf(type) % Object.keys(COLORS).length]
          }))

        setUserTypeData(userTypeChartData)

        // Fetch message distribution by hour
        const messageDistribution: Record<string, number> = {}
        for (let i = 0; i < 24; i++) {
          messageDistribution[`${i}:00`] = 0
        }

        const messagesByHourQuery = query(
          collection(db, "messages"),
          where("timestamp", ">=", Timestamp.fromDate(oneDayAgo)),
          orderBy("timestamp", "desc")
        )

        const messagesByHourSnapshot = await getDocs(messagesByHourQuery)
        messagesByHourSnapshot.forEach(doc => {
          const hour = new Date(doc.data().timestamp.toDate()).getHours()
          messageDistribution[`${hour}:00`]++
        })

        const messageChartData = Object.entries(messageDistribution).map(([hour, count]) => ({
          hour,
          count
        }))

        setMessageData(messageChartData)

        // Fetch bot usage data
        const botUsageQuery = query(collection(db, "bot_usage"))
        const botUsageSnapshot = await getDocs(botUsageQuery)
        const botUsage: Record<string, number> = {}

        botUsageSnapshot.forEach(doc => {
          const botName = doc.data().botName
          botUsage[botName] = (botUsage[botName] || 0) + 1
        })

        const botUsageChartData = Object.entries(botUsage)
          .sort((a, b) => b[1] - a[1]) // Sort by usage count
          .map(([name, usage]) => ({
            name,
            usage
          }))

        setBotUsageData(botUsageChartData)
      } catch (error) {
        console.error("Error fetching analytics data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8 mt-8">
      {/* User Activity Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300"
      >
        <h3 className="text-lg font-semibold text-white mb-4">User Activity (Last 7 Days)</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={userActivityData}>
              <defs>
                <linearGradient id="colorActivities" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.info} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={COLORS.info} stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorNewUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.8}/>
                  <stop offset="95%" stopColor={COLORS.success} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis 
                dataKey="date" 
                stroke="#666"
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return `${date.getDate()}/${date.getMonth() + 1}`
                }}
              />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
                labelFormatter={(label) => {
                  const date = new Date(label)
                  return `${date.toLocaleDateString()}`
                }}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="activities" 
                stroke={COLORS.primary} 
                fillOpacity={1} 
                fill="url(#colorActivities)" 
                name="Activities"
                strokeWidth={2}
                dot={{ fill: COLORS.primary }}
              />
              <Area 
                type="monotone" 
                dataKey="messages" 
                stroke={COLORS.info} 
                fillOpacity={1} 
                fill="url(#colorMessages)" 
                name="Messages"
                strokeWidth={2}
                dot={{ fill: COLORS.info }}
              />
              <Area 
                type="monotone" 
                dataKey="newUsers" 
                stroke={COLORS.success} 
                fillOpacity={1} 
                fill="url(#colorNewUsers)" 
                name="New Users"
                strokeWidth={2}
                dot={{ fill: COLORS.success }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Types Distribution */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold text-white mb-4">User Distribution</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={userTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a1a', 
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bot Usage Distribution */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Bot Usage Distribution</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                cx="50%"
                cy="50%"
                innerRadius="20%"
                outerRadius="80%"
                data={botUsageData}
                startAngle={180}
                endAngle={0}
              >
                <RadialBar
                  label={{ position: 'insideStart', fill: '#fff' }}
                  background
                  dataKey="usage"
                >
                  {botUsageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={Object.values(COLORS)[index % Object.keys(COLORS).length]} />
                  ))}
                </RadialBar>
                <Legend />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1a1a1a', 
                    border: 'none',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                  }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Message Distribution by Hour */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-300"
      >
        <h3 className="text-lg font-semibold text-white mb-4">Message Distribution (Last 24 Hours)</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={messageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#333" />
              <XAxis dataKey="hour" stroke="#666" />
              <YAxis stroke="#666" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a1a', 
                  border: 'none',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="count" 
                stroke={COLORS.primary} 
                strokeWidth={2} 
                dot={{ fill: COLORS.primary }} 
                name="Messages" 
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  )
} 