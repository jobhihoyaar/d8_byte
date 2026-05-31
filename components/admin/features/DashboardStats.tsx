'use client'

import { Card } from '@/components/ui/card'
import { Users, MessageSquare, UserCheck, Activity } from 'lucide-react'
import { useEffect, useState } from 'react'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { firestore } from '@/lib/firebaseConfig'

interface UserStats {
  totalUsers: number
  activeUsers: number
  messagesToday: number
  engagementRate: number
}

export default function DashboardStats() {
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    messagesToday: 0,
    engagementRate: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch total users
        const usersSnapshot = await getDocs(collection(firestore, 'users'))
        const totalUsers = usersSnapshot.size

        // Fetch active users (users who were active in the last 24 hours)
        const activeUsersQuery = query(
          collection(firestore, 'users'),
          where('lastActive', '>=', new Date(Date.now() - 24 * 60 * 60 * 1000))
        )
        const activeUsersSnapshot = await getDocs(activeUsersQuery)
        const activeUsers = activeUsersSnapshot.size

        // Calculate engagement rate
        const engagementRate = totalUsers > 0 ? (activeUsers / totalUsers) * 100 : 0

        setStats({
          totalUsers,
          activeUsers,
          messagesToday: 0, // You can implement this if you track messages
          engagementRate
        })
      } catch (error) {
        console.error('Error fetching stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toString(),
      change: '+0%',
      icon: Users,
      trend: 'up'
    },
    {
      title: 'Active Now',
      value: stats.activeUsers.toString(),
      change: '+0%',
      icon: UserCheck,
      trend: 'up'
    },
    {
      title: 'Messages Today',
      value: stats.messagesToday.toString(),
      change: '+0%',
      icon: MessageSquare,
      trend: 'up'
    },
    {
      title: 'Engagement Rate',
      value: `${stats.engagementRate.toFixed(1)}%`,
      change: '+0%',
      icon: Activity,
      trend: 'up'
    }
  ]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat, index) => {
        const Icon = stat.icon
        return (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <div className="flex items-baseline">
                  <h3 className="text-2xl font-bold mt-2">{stat.value}</h3>
                  <span className={`ml-2 text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <Icon className="w-5 h-5 text-primary" />
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
} 