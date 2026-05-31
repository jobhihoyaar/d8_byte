"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

interface ChartData {
  name: string
  value: number
}

interface AdminChartsProps {
  data: ChartData[]
  title?: string
}

export function AdminCharts({ data, title = "Activity Overview" }: AdminChartsProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="bg-white/5 rounded-xl p-6 border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-6">{title}</h2>
        <div className="h-[300px] flex items-center justify-center">
          <div className="animate-pulse">
            <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
            <div className="h-32 w-full bg-white/10 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white/5 rounded-xl p-6 border border-white/5">
        <h2 className="text-lg font-semibold text-white mb-6">{title}</h2>
        <div className="h-[300px] flex items-center justify-center">
          <p className="text-white/60">No data available</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/5 rounded-xl p-6 border border-white/5"
    >
      <h2 className="text-lg font-semibold text-white mb-6">{title}</h2>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="name" 
              stroke="rgba(255,255,255,0.6)"
              tick={{ fill: 'rgba(255,255,255,0.6)' }}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.6)"
              tick={{ fill: 'rgba(255,255,255,0.6)' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1a1a1a',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: 'white'
              }}
              labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
              formatter={(value: number) => [value, 'Users']}
            />
            <Bar 
              dataKey="value" 
              fill="#fe3e00"
              radius={[4, 4, 0, 0]}
              animationDuration={1500}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  )
} 