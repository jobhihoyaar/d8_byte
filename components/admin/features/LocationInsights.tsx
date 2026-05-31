"use client"

import { useState, useEffect } from 'react'
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore'
import { firestore } from '@/lib/firebaseConfig'
import { MapPin, Users, Navigation, Globe } from 'lucide-react'
import { toast } from 'sonner'

interface LocationData {
  geohash: string
  latitude: number
  longitude: number
  userId: string
  updatedAt: string
}

interface LocationStats {
  totalLocations: number
  activeUsers: number
  recentUpdates: LocationData[]
  locationClusters: { [key: string]: number }
  lastUpdateTime: string | null
}

export default function LocationInsights() {
  const [loading, setLoading] = useState(true)
  const [locationData, setLocationData] = useState<LocationData[]>([])
  const [stats, setStats] = useState<LocationStats>({
    totalLocations: 0,
    activeUsers: 0,
    recentUpdates: [],
    locationClusters: {},
    lastUpdateTime: null
  })

  useEffect(() => {
    fetchLocationData()
    // Refresh data every 30 seconds
    const interval = setInterval(fetchLocationData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchLocationData = async () => {
    try {
      const locationsRef = collection(firestore, 'userLocations')
      // Get all locations, ordered by most recent first
      const q = query(locationsRef, orderBy('updatedAt', 'desc'))
      const snapshot = await getDocs(q)
      
      const locations: LocationData[] = []
      snapshot.forEach((doc) => {
        const data = doc.data()
        locations.push({
          geohash: data.geohash || '',
          latitude: data.latitude || 0,
          longitude: data.longitude || 0,
          userId: data.userId || doc.id,
          updatedAt: data.updatedAt?.toDate?.() || new Date().toISOString()
        })
      })

      setLocationData(locations)
      calculateStats(locations)
    } catch (error) {
      console.error('Error fetching location data:', error)
      toast.error('Failed to fetch location data')
    } finally {
      setLoading(false)
    }
  }

  const calculateStats = (locations: LocationData[]) => {
    const now = new Date()
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000)

    const stats: LocationStats = {
      totalLocations: locations.length,
      activeUsers: new Set(locations.map(loc => loc.userId)).size,
      recentUpdates: locations.slice(0, 5),
      locationClusters: {},
      lastUpdateTime: locations[0]?.updatedAt || null
    }

    // Group locations by geohash prefix (first 4 characters) to identify clusters
    locations.forEach(loc => {
      if (loc.geohash) {
        const areaPrefix = loc.geohash.substring(0, 4)
        stats.locationClusters[areaPrefix] = (stats.locationClusters[areaPrefix] || 0) + 1
      }
    })

    setStats(stats)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          icon={<MapPin className="w-5 h-5" />}
          title="Total Location Points"
          value={stats.totalLocations}
          color="orange"
        />
        <StatCard
          icon={<Users className="w-5 h-5" />}
          title="Unique Users"
          value={stats.activeUsers}
          color="blue"
        />
        <StatCard
          icon={<Globe className="w-5 h-5" />}
          title="Location Clusters"
          value={Object.keys(stats.locationClusters).length}
          color="purple"
          subtitle={stats.lastUpdateTime ? `Last update: ${new Date(stats.lastUpdateTime).toLocaleString()}` : ''}
        />
      </div>

      {/* Recent Updates */}
      <div className="bg-black/20 backdrop-blur-lg rounded-xl p-6">
        <h2 className="text-lg font-medium text-white mb-4">Recent Location Updates</h2>
        <div className="space-y-4">
          {stats.recentUpdates.map((location, index) => (
            <div key={index} className="flex items-start gap-4 p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200">
              <div className="p-2 bg-[#fe3e00]/10 rounded-lg">
                <Navigation className="w-4 h-4 text-[#fe3e00]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-white font-medium">User {location.userId.substring(0, 8)}...</span>
                  <span className="text-white/40 text-sm">
                    {new Date(location.updatedAt).toLocaleString()}
                  </span>
                </div>
                <div className="text-white/60 text-sm mt-1">
                  Lat: {location.latitude.toFixed(6)}, Long: {location.longitude.toFixed(6)}
                </div>
                <div className="text-white/40 text-sm">
                  Geohash: {location.geohash}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Location Clusters */}
      <div className="bg-black/20 backdrop-blur-lg rounded-xl p-6">
        <h2 className="text-lg font-medium text-white mb-4">Location Distribution</h2>
        <div className="space-y-4">
          {Object.entries(stats.locationClusters)
            .sort(([, a], [, b]) => b - a)
            .map(([geohash, count], index) => (
              <div key={geohash} className="relative">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white/60">Area {geohash}</span>
                  <span className="text-white">{count} users</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#fe3e00] transition-all duration-500"
                    style={{
                      width: `${(count / stats.totalLocations) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ 
  icon, 
  title, 
  value, 
  color,
  subtitle 
}: { 
  icon: React.ReactNode, 
  title: string, 
  value: number, 
  color: string,
  subtitle?: string 
}) {
  const colorClasses = {
    blue: 'bg-blue-500/10 text-blue-500',
    orange: 'bg-[#fe3e00]/10 text-[#fe3e00]',
    purple: 'bg-purple-500/10 text-purple-500'
  }

  return (
    <div className="p-6 rounded-xl bg-black/20 backdrop-blur-lg hover:bg-black/30 transition-all duration-200">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
          {icon}
        </div>
        <div>
          <p className="text-sm text-white/60">{title}</p>
          <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
          {subtitle && <p className="text-xs text-white/40 mt-1">{subtitle}</p>}
        </div>
      </div>
    </div>
  )
} 