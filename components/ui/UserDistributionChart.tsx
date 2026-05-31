"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import { db } from "@/lib/firebaseConfig"
import { collection, query, getDocs } from "firebase/firestore"

interface UserDistributionData {
  name: string
  value: number
}

export function UserDistributionChart() {
  const [data, setData] = useState<UserDistributionData[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetchUserDistribution()
  }, [])

  const fetchUserDistribution = async () => {
    try {
      const usersRef = collection(db, "users")
      const querySnapshot = await getDocs(usersRef)
      
      let regularCount = 0
      let premiumCount = 0

      querySnapshot.forEach((doc) => {
        const userData = doc.data()
        if (userData.userType === 'premium') {
          premiumCount++
        } else {
          regularCount++
        }
      })

      const total = regularCount + premiumCount
      const chartData = [
        { name: 'Regular', value: regularCount },
        { name: 'Premium', value: premiumCount }
      ]

      setData(chartData)
    } catch (error) {
      console.error("Error fetching user distribution:", error)
    }
  }

  if (!mounted) {
    return (
      <div className="bg-white/5 rounded-xl p-6 border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-6">User Distribution</h2>
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse">
            <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
            <div className="h-32 w-full bg-white/10 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  const COLORS = ['#00e676', '#fe3e00']

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 rounded-xl p-6 border border-white/5"
    >
      <h2 className="text-lg font-semibold text-white mb-6">User Distribution</h2>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
              dataKey="value"
              label={({ name, value, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a1a',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: 'white'
              }}
              formatter={(value: number) => [`${value} Users`, '']}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              content={({ payload }) => (
                <div className="flex justify-center gap-4 mt-4">
                  {payload?.map((entry, index) => (
                    <div key={`legend-${index}`} className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-sm"
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-white/60">{entry.value}</span>
                    </div>
                  ))}
                </div>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
} 