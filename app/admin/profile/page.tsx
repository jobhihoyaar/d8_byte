"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { User, Mail, Lock, Camera, Save, X, Heart, MessageSquare, Users, Shield, Activity, Globe, MapPin, Calendar, Star, Music, Film, Book, Gamepad, Coffee, Plane } from "lucide-react"
import { auth, db } from "@/lib/firebaseConfig"
import { doc, getDoc, updateDoc, collection, query, where, getDocs, Timestamp } from "firebase/firestore"
import { uploadToCloudinary } from "@/services/cloudinaryService"
import { AdminCharts } from "@/components/ui/AdminCharts"
import { UserDistributionChart } from "@/components/ui/UserDistributionChart"

interface ChartData {
  name: string
  value: number
}

interface AdminProfile {
  displayName: string
  email: string
  photoURL: string
  bio: string
  createdAt: string
  location: string
  interests: string[]
  preferences: {
    ageRange: [number, number]
    distance: number
    gender: string[]
  }
  stats: {
    totalUsers: number
    activeUsers: number
    matchesMade: number
    reportsHandled: number
  }
  activity: {
    lastActive: string
    totalActions: number
    recentActions: string[]
  }
}

export default function AdminProfile() {
  const router = useRouter()
  const [profile, setProfile] = useState<AdminProfile>({
    displayName: "",
    email: "",
    photoURL: "",
    bio: "",
    createdAt: "",
    location: "",
    interests: [],
    preferences: {
      ageRange: [18, 99],
      distance: 50,
      gender: ["male", "female", "other"]
    },
    stats: {
      totalUsers: 0,
      activeUsers: 0,
      matchesMade: 0,
      reportsHandled: 0
    },
    activity: {
      lastActive: "",
      totalActions: 0,
      recentActions: []
    }
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [weeklyData, setWeeklyData] = useState<ChartData[]>([])
  const [monthlyData, setMonthlyData] = useState<ChartData[]>([])

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser
        if (!user) {
          router.push("/login")
          return
        }

        const adminDoc = await getDoc(doc(db, "admins", user.uid))
        if (adminDoc.exists()) {
          const data = adminDoc.data()
          setProfile({
            displayName: data.displayName || user.displayName || "",
            email: user.email || "",
            photoURL: data.photoURL || user.photoURL || "",
            bio: data.bio || "",
            createdAt: data.createdAt || new Date().toISOString(),
            location: data.location || "",
            interests: data.interests || [],
            preferences: data.preferences || {
              ageRange: [18, 99],
              distance: 50,
              gender: ["male", "female", "other"]
            },
            stats: data.stats || {
              totalUsers: 0,
              activeUsers: 0,
              matchesMade: 0,
              reportsHandled: 0
            },
            activity: data.activity || {
              lastActive: new Date().toISOString(),
              totalActions: 0,
              recentActions: []
            }
          })
        }
      } catch (error) {
        console.error("Error fetching profile:", error)
        setError("Failed to load profile")
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [router])

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        // Fetch weekly data
        const now = new Date()
        const startOfWeek = new Date(now.setDate(now.getDate() - 7))
        const usersRef = collection(db, "users")
        const q = query(usersRef, where("createdAt", ">=", Timestamp.fromDate(startOfWeek)))
        const querySnapshot = await getDocs(q)
        
        const weeklyStats = Array(7).fill(0)
        querySnapshot.forEach((doc) => {
          const data = doc.data()
          const createdAt = data.createdAt?.toDate()
          if (createdAt) {
            const dayIndex = createdAt.getDay()
            weeklyStats[dayIndex]++
          }
        })

        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        const weeklyChartData = days.map((day, index) => ({
          name: day,
          value: weeklyStats[index]
        }))
        setWeeklyData(weeklyChartData)

        // Fetch monthly data
        const startOfYear = new Date(now.getFullYear(), 0, 1)
        const monthlyQuery = query(usersRef, where("createdAt", ">=", Timestamp.fromDate(startOfYear)))
        const monthlySnapshot = await getDocs(monthlyQuery)
        
        const monthlyStats = Array(12).fill(0)
        monthlySnapshot.forEach((doc) => {
          const data = doc.data()
          const createdAt = data.createdAt?.toDate()
          if (createdAt) {
            const monthIndex = createdAt.getMonth()
            monthlyStats[monthIndex]++
          }
        })

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        const monthlyChartData = months.map((month, index) => ({
          name: month,
          value: monthlyStats[index]
        }))
        setMonthlyData(monthlyChartData)
      } catch (error) {
        console.error("Error fetching chart data:", error)
      }
    }

    fetchChartData()
  }, [])

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSaving(true)
      const imageUrl = await uploadToCloudinary(file)
      setProfile(prev => ({ ...prev, photoURL: imageUrl }))
    } catch (error) {
      console.error("Error uploading image:", error)
      setError("Failed to upload image")
    } finally {
      setSaving(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const user = auth.currentUser
      if (!user) {
        router.push("/login")
        return
      }

      await updateDoc(doc(db, "admins", user.uid), {
        displayName: profile.displayName,
        photoURL: profile.photoURL,
        bio: profile.bio,
        location: profile.location,
        interests: profile.interests,
        preferences: profile.preferences,
        updatedAt: new Date().toISOString()
      })

      setIsEditing(false)
    } catch (error) {
      console.error("Error saving profile:", error)
      setError("Failed to save profile")
    } finally {
      setSaving(false)
    }
  }

  const getInterestIcon = (interest: string) => {
    switch (interest.toLowerCase()) {
      case 'music': return <Music className="w-4 h-4" />
      case 'movies': return <Film className="w-4 h-4" />
      case 'books': return <Book className="w-4 h-4" />
      case 'gaming': return <Gamepad className="w-4 h-4" />
      case 'coffee': return <Coffee className="w-4 h-4" />
      case 'travel': return <Plane className="w-4 h-4" />
      default: return <Star className="w-4 h-4" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#fe3e00]" />
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#1a1a1a] rounded-xl shadow-lg overflow-hidden border border-white/5"
      >
        {/* Profile Header */}
        <div className="relative h-56 bg-gradient-to-r from-[#fe3e00] to-[#ff6b00]">
          <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black)]" />
          <div className="absolute -bottom-20 left-8">
            <div className="relative group">
              <div className="w-40 h-40 rounded-full bg-[#1a1a1a] p-1.5 ring-4 ring-[#1a1a1a]">
                <div className="w-full h-full rounded-full overflow-hidden">
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#fe3e00] flex items-center justify-center">
                      <User className="w-16 h-16 text-white" />
                    </div>
                  )}
                </div>
              </div>
              {isEditing && (
                <label className="absolute bottom-2 right-2 bg-[#fe3e00] p-2.5 rounded-full cursor-pointer hover:bg-[#ff6b00] transition-colors shadow-lg">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Camera className="w-5 h-5 text-white" />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Profile Content */}
        <div className="pt-24 px-8 pb-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 text-red-500 rounded-lg text-sm border border-red-500/20">
              {error}
            </div>
          )}

          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-white">
                {isEditing ? (
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={(e) => setProfile(prev => ({ ...prev, displayName: e.target.value }))}
                    className="bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] outline-none w-full max-w-md"
                  />
                ) : (
                  profile.displayName
                )}
              </h1>
              <div className="flex flex-wrap items-center gap-4">
                <p className="text-white/60 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                  <Mail className="w-4 h-4" />
                  {profile.email}
                </p>
                <p className="text-white/60 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                  <MapPin className="w-4 h-4" />
                  {isEditing ? (
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => setProfile(prev => ({ ...prev, location: e.target.value }))}
                      className="bg-transparent border-none outline-none text-white/60 placeholder-white/40"
                      placeholder="Add location"
                    />
                  ) : (
                    profile.location || "Add location"
                  )}
                </p>
                <p className="text-white/60 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                  <Calendar className="w-4 h-4" />
                  Joined {new Date(profile.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#fe3e00] text-white rounded-lg hover:bg-[#ff6b00] transition-colors disabled:opacity-50 shadow-lg"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors"
                >
                  <User className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: Users, label: "Total Users", value: profile.stats.totalUsers, color: "from-blue-500/10 to-blue-500/5" },
              { icon: Heart, label: "Matches Made", value: profile.stats.matchesMade, color: "from-pink-500/10 to-pink-500/5" },
              { icon: MessageSquare, label: "Active Users", value: profile.stats.activeUsers, color: "from-green-500/10 to-green-500/5" },
              { icon: Shield, label: "Reports Handled", value: profile.stats.reportsHandled, color: "from-orange-500/10 to-orange-500/5" }
            ].map((stat, index) => (
              <div key={index} className="p-6 rounded-xl bg-gradient-to-br border border-white/5 hover:border-white/10 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-white/60">{stat.label}</p>
                    <p className="text-2xl font-semibold text-white">{stat.value}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <AdminCharts 
              title="Weekly User Activity"
              data={weeklyData}
            />
            <UserDistributionChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Bio and Interests */}
            <div className="space-y-8">
              <div className="bg-white/5 rounded-xl p-6 border border-white/5">
                <h2 className="text-lg font-semibold text-white mb-4">About Me</h2>
                {isEditing ? (
                  <textarea
                    value={profile.bio}
                    onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] outline-none resize-none h-32"
                    placeholder="Tell us about yourself..."
                  />
                ) : (
                  <p className="text-white/80 leading-relaxed">
                    {profile.bio || "No bio added yet"}
                  </p>
                )}
              </div>

              <div className="bg-white/5 rounded-xl p-6 border border-white/5">
                <h2 className="text-lg font-semibold text-white mb-4">Interests</h2>
                {isEditing ? (
                  <div className="flex flex-wrap gap-3">
                    {["Music", "Movies", "Books", "Gaming", "Coffee", "Travel"].map((interest) => (
                      <button
                        key={interest}
                        onClick={() => {
                          const newInterests = profile.interests.includes(interest)
                            ? profile.interests.filter(i => i !== interest)
                            : [...profile.interests, interest]
                          setProfile(prev => ({ ...prev, interests: newInterests }))
                        }}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm transition-all ${
                          profile.interests.includes(interest)
                            ? "bg-[#fe3e00] text-white shadow-lg"
                            : "bg-white/5 text-white/60 hover:bg-white/10"
                        }`}
                      >
                        {getInterestIcon(interest)}
                        {interest}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-3">
                    {profile.interests.length > 0 ? (
                      profile.interests.map((interest) => (
                        <span
                          key={interest}
                          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 text-white/60 text-sm"
                        >
                          {getInterestIcon(interest)}
                          {interest}
                        </span>
                      ))
                    ) : (
                      <p className="text-white/60">No interests added yet</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Preferences and Activity */}
            <div className="space-y-8">
              <div className="bg-white/5 rounded-xl p-6 border border-white/5">
                <h2 className="text-lg font-semibold text-white mb-4">Preferences</h2>
                <div className="space-y-6">
                  <div>
                    <p className="text-white/60 mb-2">Age Range</p>
                    {isEditing ? (
                      <div className="flex items-center gap-3">
                        <input
                          type="number"
                          value={profile.preferences.ageRange[0]}
                          onChange={(e) => setProfile(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              ageRange: [parseInt(e.target.value), prev.preferences.ageRange[1]]
                            }
                          }))}
                          className="w-24 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] outline-none"
                        />
                        <span className="text-white/60">to</span>
                        <input
                          type="number"
                          value={profile.preferences.ageRange[1]}
                          onChange={(e) => setProfile(prev => ({
                            ...prev,
                            preferences: {
                              ...prev.preferences,
                              ageRange: [prev.preferences.ageRange[0], parseInt(e.target.value)]
                            }
                          }))}
                          className="w-24 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] outline-none"
                        />
                      </div>
                    ) : (
                      <p className="text-white/80 text-lg">
                        {profile.preferences.ageRange[0]} - {profile.preferences.ageRange[1]} years
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-white/60 mb-2">Distance</p>
                    {isEditing ? (
                      <input
                        type="number"
                        value={profile.preferences.distance}
                        onChange={(e) => setProfile(prev => ({
                          ...prev,
                          preferences: {
                            ...prev.preferences,
                            distance: parseInt(e.target.value)
                          }
                        }))}
                        className="w-24 bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-white focus:border-[#fe3e00] focus:ring-1 focus:ring-[#fe3e00] outline-none"
                      />
                    ) : (
                      <p className="text-white/80 text-lg">{profile.preferences.distance} km</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white/5 rounded-xl p-6 border border-white/5">
                <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
                <div className="space-y-4">
                  {profile.activity.recentActions.length > 0 ? (
                    profile.activity.recentActions.map((action, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
                        <div className="p-2 rounded-lg bg-[#fe3e00]/10">
                          <Activity className="w-5 h-5 text-[#fe3e00]" />
                        </div>
                        <p className="text-white/80">{action}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-white/60">No recent activity</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
} 