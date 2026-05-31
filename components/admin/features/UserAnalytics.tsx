'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts'

interface UserStats {
  totalUsers: number
  activeUsers: number
  newUsersToday: number
  onlineUsers: number
}

interface LocationData {
  city: string
  count: number
}

export default function UserAnalytics() {
  const [stats, setStats] = useState<UserStats>({
    totalUsers: 0,
    activeUsers: 0,
    newUsersToday: 0,
    onlineUsers: 0
  })
  const [locationData, setLocationData] = useState<LocationData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const usersRef = collection(firestore, 'users')
        const onlineUsersRef = collection(firestore, 'onlineUsers')
        const userLocationsRef = collection(firestore, 'userLocations')
        
        // Get total users
        const usersSnapshot = await getDocs(usersRef)
        const totalUsers = usersSnapshot.size

        // Get active users (active in last 24 hours)
        const yesterday = new Date()
        yesterday.setDate(yesterday.getDate() - 1)
        const activeUsersQuery = query(
          usersRef,
          where('lastActive', '>=', yesterday)
        )
        const activeUsersSnapshot = await getDocs(activeUsersQuery)
        const activeUsers = activeUsersSnapshot.size

        // Get new users today
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const newUsersQuery = query(
          usersRef,
          where('createdAt', '>=', today)
        )
        const newUsersSnapshot = await getDocs(newUsersQuery)
        const newUsersToday = newUsersSnapshot.size

        // Get online users
        const onlineUsersSnapshot = await getDocs(onlineUsersRef)
        const onlineUsers = onlineUsersSnapshot.size

        setStats({
          totalUsers,
          activeUsers,
          newUsersToday,
          onlineUsers
        })

        // Get location data
        const locationSnapshot = await getDocs(userLocationsRef)
        const locationCounts: { [key: string]: number } = {}
        
        locationSnapshot.docs.forEach(doc => {
          const city = doc.data().city
          locationCounts[city] = (locationCounts[city] || 0) + 1
        })

        const locationDataArray = Object.entries(locationCounts)
          .map(([city, count]) => ({ city, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 10) // Top 10 cities

        setLocationData(locationDataArray)
        setLoading(false)
      } catch (error) {
        console.error('Error fetching user stats:', error)
        setLoading(false)
      }
    }

    fetchUserStats()
    const interval = setInterval(fetchUserStats, 5 * 60 * 1000) // Refresh every 5 minutes

    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return <div>Loading analytics...</div>
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users (24h)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Users Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.newUsersToday}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Online Now</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.onlineUsers}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>User Distribution by City</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData}>
                <XAxis dataKey="city" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
} 