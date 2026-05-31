"use client"

import {useState, useEffect} from 'react'
import {collection, query, getDocs, deleteDoc, doc, updateDoc} from 'firebase/firestore'
import {firestore} from '@/lib/firebaseConfig'
import {
    Users,
    Activity,
    Map,
    Award,
    Pencil,
    Trash2,
    X,
    Check,
    BarChart2,
    LineChart,
    PieChart as PieChartIcon
} from 'lucide-react'
import {toast} from 'sonner'
import AdminDropdown from '@/components/ui/AdminDropdown'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts'
import {Card, CardContent, CardHeader, CardTitle} from '@/components/ui/card'
import {motion} from 'framer-motion'

interface AddressType {
    city?: string
    country?: string
    state?: string
    street?: string
    zipcode?: string
}

interface UserProfile {
    id: string
    displayName?: string
    email: string
    photoURL?: string
    genderIdentity?: string
    interests?: string[]
    interest?: string[]
    address: AddressType
    mbti?: string
    role?: string
    premium?: boolean
    isProfileComplete?: boolean
    createdAt?: any
    lastActive?: string
    sessionDuration?: number
    messageCount?: number
    city?: string
}

interface UserStats {
    totalUsers: number
    activeUsers: number
    premiumUsers: number
    locations: { [key: string]: number }
    mbtiDistribution: { [key: string]: number }
    roleDistribution: { [key: string]: number }
    statusDistribution: { [key: string]: number }
    genderDistribution: { [key: string]: number }
    interestDistribution: { [key: string]: number }
    engagementMetrics: {
        dailyActiveUsers: number
        weeklyActiveUsers: number
        monthlyActiveUsers: number
        averageSessionDuration: number
        messagesPerUser: number
        loginFrequency: number
    }
    activityTrends: {
        daily: { date: string; count: number }[]
        weekly: { date: string; count: number }[]
        monthly: { date: string; count: number }[]
    }
}

type ColorType = 'blue' | 'green' | 'orange' | 'purple'

const dropdownStyles = `w-full bg-black/20 border border-white/10 rounded px-2 py-1 text-white 
  focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50 appearance-none 
  bg-[#1a1a1a] hover:bg-[#252525] transition-colors
  [&>option]:bg-[#1a1a1a] [&>option]:text-white [&>option]:py-2
  cursor-pointer`

const COLORS = {
    primary: '#fe3e00',
    secondary: '#3b82f6',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4',
    purple: '#8b5cf6'
}

interface CityData {
    name: string
    count: number
    percentage: number
}

export default function UserDistribution() {
    const [stats, setStats] = useState<UserStats>({
        totalUsers: 0,
        activeUsers: 0,
        premiumUsers: 0,
        locations: {},
        mbtiDistribution: {},
        roleDistribution: {},
        statusDistribution: {},
        genderDistribution: {},
        interestDistribution: {},
        engagementMetrics: {
            dailyActiveUsers: 0,
            weeklyActiveUsers: 0,
            monthlyActiveUsers: 0,
            averageSessionDuration: 0,
            messagesPerUser: 0,
            loginFrequency: 0
        },
        activityTrends: {
            daily: [],
            weekly: [],
            monthly: []
        }
    })
    const [users, setUsers] = useState<UserProfile[]>([])
    const [loading, setLoading] = useState(true)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [formData, setFormData] = useState<Partial<UserProfile>>({})
    const [filterStatus, setFilterStatus] = useState('')
    const [filterRole, setFilterRole] = useState('')
    const [cityData, setCityData] = useState<CityData[]>([])

    const roleOptions = [
        {value: "", label: "All Roles"},
        {value: "user", label: "User"},
        {value: "admin", label: "Admin"},
        {value: "moderator", label: "Moderator"}
    ]

    const statusOptions = [
        {value: "", label: "All Status"},
        {value: "active", label: "Active"},
        {value: "inactive", label: "Inactive"},
        {value: "banned", label: "Banned"},
        {value: "suspended", label: "Suspended"}
    ]

    const genderOptions = [
        {value: "", label: "Select Gender"},
        {value: "male", label: "Male"},
        {value: "female", label: "Female"},
        {value: "other", label: "Other"}
    ]

    useEffect(() => {
        fetchUserStats()
        fetchUserDistribution()
    }, [])

    const getLocation = (address: AddressType) => {
        return [
            address?.street ?? "",
            address?.city ?? "",
            address?.state ?? "",
            address?.zipcode ?? "",
            address?.country ?? ""
        ].filter(Boolean).join(" ");
    };


    const fetchUserStats = async () => {
        try {
            const usersRef = collection(firestore, 'users')
            const snapshot = await getDocs(query(usersRef))

            const userStats: UserStats = {
                totalUsers: 0,
                activeUsers: 0,
                premiumUsers: 0,
                locations: {},
                mbtiDistribution: {},
                roleDistribution: {},
                statusDistribution: {},
                genderDistribution: {},
                interestDistribution: {},
                engagementMetrics: {
                    dailyActiveUsers: 0,
                    weeklyActiveUsers: 0,
                    monthlyActiveUsers: 0,
                    averageSessionDuration: 0,
                    messagesPerUser: 0,
                    loginFrequency: 0
                },
                activityTrends: {
                    daily: [],
                    weekly: [],
                    monthly: []
                }
            }

            const usersList: UserProfile[] = []
            const today = new Date()
            const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
            const lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

            snapshot.forEach((doc) => {
                const userData = doc.data() as UserProfile
                userData.id = doc.id
                usersList.push(userData)

                // Update stats
                userStats.totalUsers++
                if (userData.isProfileComplete === true) userStats.activeUsers++
                if (userData.premium) userStats.premiumUsers++

                // Update distributions
                if (userData.address) {
                    userStats.locations[getLocation(userData.address)] = (userStats.locations[getLocation(userData.address)] || 0) + 1
                }
                if (userData.mbti) {
                    userStats.mbtiDistribution[userData.mbti] = (userStats.mbtiDistribution[userData.mbti] || 0) + 1
                }
                if (userData.role) {
                    userStats.roleDistribution[userData.role] = (userStats.roleDistribution[userData.role] || 0) + 1
                }
                if (userData.isProfileComplete) {
                    userStats.statusDistribution[userData.isProfileComplete ? "Active" : "Inactive"] = (userStats.statusDistribution[userData.isProfileComplete ? "Active" : "Inactive"] || 0) + 1
                }
                if (userData.genderIdentity) {
                    userStats.genderDistribution[userData.genderIdentity] = (userStats.genderDistribution[userData.genderIdentity] || 0) + 1
                }

                // Handle both interest and interests arrays
                const interestArray = userData.interests || userData.interest || []
                interestArray.forEach(interest => {
                    userStats.interestDistribution[interest] = (userStats.interestDistribution[interest] || 0) + 1
                })

                // Calculate engagement metrics
                const lastActive = userData.lastActive ? new Date(userData.lastActive) : null
                if (lastActive) {
                    if (lastActive >= today) userStats.engagementMetrics.dailyActiveUsers++
                    if (lastActive >= lastWeek) userStats.engagementMetrics.weeklyActiveUsers++
                    if (lastActive >= lastMonth) userStats.engagementMetrics.monthlyActiveUsers++
                }

                // Calculate average session duration and messages per user
                if (userData.sessionDuration) {
                    userStats.engagementMetrics.averageSessionDuration += userData.sessionDuration
                }
                if (userData.messageCount) {
                    userStats.engagementMetrics.messagesPerUser += userData.messageCount
                }
            })

            // Calculate averages
            if (userStats.totalUsers > 0) {
                userStats.engagementMetrics.averageSessionDuration /= userStats.totalUsers
                userStats.engagementMetrics.messagesPerUser /= userStats.totalUsers
            }

            // Generate activity trends data
            const generateTrendData = (days: number) => {
                const data = []
                for (let i = days - 1; i >= 0; i--) {
                    const date = new Date(today.getTime() - i * 24 * 60 * 60 * 1000)
                    const count = usersList.filter(user => {
                        const lastActive = user.lastActive ? new Date(user.lastActive) : null
                        return lastActive && lastActive.toDateString() === date.toDateString()
                    }).length
                    data.push({date: date.toISOString().split('T')[0], count})
                }
                return data
            }

            userStats.activityTrends.daily = generateTrendData(7)
            userStats.activityTrends.weekly = generateTrendData(30)
            userStats.activityTrends.monthly = generateTrendData(90)

            setStats(userStats)
            setUsers(usersList)
        } catch (error) {
            console.error('Error fetching user stats:', error)
            toast.error('Failed to fetch user data')
        } finally {
            setLoading(false)
        }
    }

    const fetchUserDistribution = async () => {
        try {
            const usersRef = collection(firestore, 'users')
            const q = query(usersRef)
            const querySnapshot = await getDocs(q)

            const cityCounts: { [key: string]: number } = {}
            let totalUsers = 0

            querySnapshot.forEach((doc) => {
                const userData = doc.data();
                const city = userData.address?.city || "Unknown";
                cityCounts[city] = (cityCounts[city] || 0) + 1;
                totalUsers++;
            });


            const cityDataArray = Object.entries(cityCounts)
                .map(([name, count]) => ({
                    name,
                    count,
                    percentage: (count / totalUsers) * 100
                }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 10)

            setCityData(cityDataArray)
        } catch (error) {
            console.error('Error fetching user distribution:', error)
        }
    }

    const handleEdit = (user: UserProfile) => {
        setEditingId(user.id)
        setFormData(user)
    }

    const handleSave = async () => {
        if (!editingId || !formData) return

        try {
            const userRef = doc(firestore, 'users', editingId)
            await updateDoc(userRef, formData)

            // Update local state
            setUsers(prev => prev.map(user =>
                user.id === editingId ? {...user, ...formData} : user
            ))

            setEditingId(null)
            setFormData({})
            toast.success('User profile updated successfully')
        } catch (error) {
            console.error('Error saving user:', error)
            toast.error('Failed to update user profile')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this user?')) return

        try {
            await deleteDoc(doc(firestore, 'users', id))
            setUsers(prev => prev.filter(user => user.id !== id))
            toast.success('User deleted successfully')
        } catch (error) {
            console.error('Error deleting user:', error)
            toast.error('Failed to delete user')
        }
    }

    const filteredUsers = users.filter(user => {
        const searchLower = searchTerm.toLowerCase()
        return (
            user.displayName?.toLowerCase().includes(searchLower) ||
            user.email.toLowerCase().includes(searchLower) ||
            getLocation(user.address)?.toLowerCase().includes(searchLower) ||
            user.mbti?.toLowerCase().includes(searchLower)
        )
    })

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fe3e00]"></div>
            </div>
        )
    }

    return (
        <div className="space-y-8 p-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">User Distribution & Analytics</h1>
                <p className="text-white/60">Comprehensive analytics and statistics about platform users</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    icon={<Users className="w-5 h-5"/>}
                    title="Total Users"
                    value={stats.totalUsers}
                    color="blue"
                />
                <StatCard
                    icon={<Activity className="w-5 h-5"/>}
                    title="Active Users"
                    value={stats.activeUsers}
                    color="green"
                />
                {/*<StatCard*/}
                {/*    icon={<Award className="w-5 h-5"/>}*/}
                {/*    title="Premium Users"*/}
                {/*    value={stats.premiumUsers}*/}
                {/*    color="orange"*/}
                {/*/>*/}
                <StatCard
                    icon={<Map className="w-5 h-5"/>}
                    title="Locations"
                    value={Object.keys(stats.locations).length}
                    color="purple"
                />
            </div>

            {/* Distribution Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Location Distribution */}
                <div className="bg-white/5 rounded-xl p-6">
                    <h2 className="text-xl font-semibold text-white mb-4">Location Distribution</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={Object.entries(stats.locations)
                                    .sort(([, a], [, b]) => b - a)
                                    .slice(0, 10)
                                    .map(([name, value]) => ({name, value}))}
                                margin={{top: 20, right: 30, left: 20, bottom: 5}}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#333"/>
                                <XAxis dataKey="name" stroke="#666"/>
                                <YAxis stroke="#666"/>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: 'none',
                                        borderRadius: '8px',
                                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
                                    }}
                                />
                                <Bar dataKey="value" fill={COLORS.primary}/>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Gender Distribution */}
                <div className="bg-white/5 rounded-xl p-6">
                    <h2 className="text-xl font-semibold text-white mb-4">Gender Distribution</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={Object.entries(stats.genderDistribution).map(([name, value]) => ({
                                        name,
                                        value
                                    }))}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {Object.entries(stats.genderDistribution).map((entry, index) => (
                                        <Cell key={`cell-${index}`}
                                              fill={Object.values(COLORS)[index % Object.keys(COLORS).length]}/>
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
                                <Legend/>
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Premium vs Regular Users */}
                {/*<div className="bg-white/5 rounded-xl p-6">*/}
                {/*    <h2 className="text-xl font-semibold text-white mb-4">Premium vs Regular Users</h2>*/}
                {/*    <div className="h-64">*/}
                {/*        <ResponsiveContainer width="100%" height="100%">*/}
                {/*            <PieChart>*/}
                {/*                <Pie*/}
                {/*                    data={[*/}
                {/*                        {name: 'Premium', value: stats.premiumUsers},*/}
                {/*                        {name: 'Regular', value: stats.totalUsers - stats.premiumUsers}*/}
                {/*                    ]}*/}
                {/*                    cx="50%"*/}
                {/*                    cy="50%"*/}
                {/*                    labelLine={false}*/}
                {/*                    label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}*/}
                {/*                    outerRadius={80}*/}
                {/*                    fill="#8884d8"*/}
                {/*                    dataKey="value"*/}
                {/*                >*/}
                {/*                    <Cell fill={COLORS.primary}/>*/}
                {/*                    <Cell fill={COLORS.secondary}/>*/}
                {/*                </Pie>*/}
                {/*                <Tooltip*/}
                {/*                    contentStyle={{*/}
                {/*                        backgroundColor: '#1a1a1a',*/}
                {/*                        border: 'none',*/}
                {/*                        borderRadius: '8px',*/}
                {/*                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'*/}
                {/*                    }}*/}
                {/*                />*/}
                {/*                <Legend/>*/}
                {/*            </PieChart>*/}
                {/*        </ResponsiveContainer>*/}
                {/*    </div>*/}
                {/*</div>*/}

                {/* Role Distribution */}
                {/*<div className="bg-white/5 rounded-xl p-6">*/}
                {/*    <h2 className="text-xl font-semibold text-white mb-4">Role Distribution</h2>*/}
                {/*    <div className="h-64">*/}
                {/*        <ResponsiveContainer width="100%" height="100%">*/}
                {/*            <BarChart*/}
                {/*                data={Object.entries(stats.roleDistribution).map(([name, value]) => ({name, value}))}*/}
                {/*                margin={{top: 20, right: 30, left: 20, bottom: 5}}*/}
                {/*            >*/}
                {/*                <CartesianGrid strokeDasharray="3 3" stroke="#333"/>*/}
                {/*                <XAxis dataKey="name" stroke="#666"/>*/}
                {/*                <YAxis stroke="#666"/>*/}
                {/*                <Tooltip*/}
                {/*                    contentStyle={{*/}
                {/*                        backgroundColor: '#1a1a1a',*/}
                {/*                        border: 'none',*/}
                {/*                        borderRadius: '8px',*/}
                {/*                        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'*/}
                {/*                    }}*/}
                {/*                />*/}
                {/*                <Bar dataKey="value" fill={COLORS.purple}/>*/}
                {/*            </BarChart>*/}
                {/*        </ResponsiveContainer>*/}
                {/*    </div>*/}
                {/*</div>*/}
            </div>

            {/* Search and Filter Section */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                    />
                </div>
                {/*<div className="flex gap-4">*/}
                {/*    <AdminDropdown*/}
                {/*        value={filterStatus}*/}
                {/*        onChange={setFilterStatus}*/}
                {/*        options={statusOptions}*/}
                {/*        placeholder="Filter by Status"*/}
                {/*        className="w-48"*/}
                {/*    />*/}
                {/*    <AdminDropdown*/}
                {/*        value={filterRole}*/}
                {/*        onChange={setFilterRole}*/}
                {/*        options={roleOptions}*/}
                {/*        placeholder="Filter by Role"*/}
                {/*        className="w-48"*/}
                {/*    />*/}
                {/*</div>*/}
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                    <tr className="border-b border-white/10">
                        <th className="px-4 py-2 text-left text-white/60">Name</th>
                        <th className="px-4 py-2 text-left text-white/60">Email</th>
                        <th className="px-4 py-2 text-left text-white/60">Gender</th>
                        <th className="px-4 py-2 text-left text-white/60">Location</th>
                        <th className="px-4 py-2 text-left text-white/60">Status</th>
                        {/*<th className="px-4 py-2 text-left text-white/60">Actions</th>*/}
                    </tr>
                    </thead>
                    <tbody>
                    {filteredUsers.map(user => (
                        <tr key={user.id} className="border-b border-white/10 hover:bg-white/5">
                            <td className="px-4 py-2">
                                <div className="flex items-center gap-3">
                                    {user.photoURL && (
                                        <img
                                            src={user.photoURL}
                                            alt={user.displayName || 'User'}
                                            className="w-8 h-8 rounded-full object-cover"
                                        />
                                    )}
                                    <span className="text-white">{user.displayName || 'N/A'}</span>
                                </div>
                            </td>
                            <td className="px-4 py-2 text-white/80">{user.email}</td>
                            <td className="px-4 py-2 text-white/80">{user.genderIdentity || 'N/A'}</td>
                            <td className="px-4 py-2 text-white/80">{getLocation(user.address) || 'N/A'}</td>
                  {/*          <td className="px-4 py-2">*/}
                  {/*<span className={`px-2 py-1 rounded-full text-xs ${*/}
                  {/*    user.role === 'admin'*/}
                  {/*        ? 'bg-purple-500/10 text-purple-500'*/}
                  {/*        : user.role === 'moderator'*/}
                  {/*            ? 'bg-blue-500/10 text-blue-500'*/}
                  {/*            : 'bg-green-500/10 text-green-500'*/}
                  {/*}`}>*/}
                  {/*  {user.role || 'user'}*/}
                  {/*</span>*/}
                  {/*          </td>*/}
                            <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                      user.isProfileComplete === true
                          ? 'bg-green-500/10 text-green-500'
                              : 'bg-yellow-500/10 text-yellow-500'
                  }`}>
                    {user.isProfileComplete ? "Active" : "Inactive"}
                  </span>
                            </td>
                            {/*<td className="px-4 py-2">*/}
                            {/*    <div className="flex gap-2">*/}
                            {/*        <button*/}
                            {/*            onClick={() => handleEdit(user)}*/}
                            {/*            className="p-1 hover:bg-blue-500/20 rounded"*/}
                            {/*        >*/}
                            {/*            <Pencil className="w-4 h-4 text-blue-500"/>*/}
                            {/*        </button>*/}
                            {/*        <button*/}
                            {/*            onClick={() => handleDelete(user.id)}*/}
                            {/*            className="p-1 hover:bg-red-500/20 rounded"*/}
                            {/*        >*/}
                            {/*            <Trash2 className="w-4 h-4 text-red-500"/>*/}
                            {/*        </button>*/}
                            {/*    </div>*/}
                            {/*</td>*/}
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* User Distribution by City */}
            <Card className="w-full mt-6">
                <CardHeader>
                    <CardTitle>User Distribution by City</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-6">
                        {cityData.map((city, index) => (
                            <motion.div
                                key={city.name}
                                initial={{opacity: 0, x: -20}}
                                animate={{opacity: 1, x: 0}}
                                transition={{delay: index * 0.1}}
                                className="relative"
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-sm font-medium">{city.name}</span>
                                    <span className="text-sm text-muted-foreground">
                    {city.count} users ({city.percentage.toFixed(1)}%)
                  </span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{width: 0}}
                                        animate={{width: `${city.percentage}%`}}
                                        transition={{duration: 1, delay: index * 0.1}}
                                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                                    />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                    {cityData.length === 0 && (
                        <div className="text-center py-4 text-muted-foreground">
                            No user location data available
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}

function StatCard({icon, title, value, color}: {
    icon: React.ReactNode,
    title: string,
    value: number,
    color: ColorType
}) {
    const colorClasses: Record<ColorType, string> = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        orange: 'bg-[#fe3e00]/10 text-[#fe3e00]',
        purple: 'bg-purple-500/10 text-purple-500'
    }

    return (
        <div className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200">
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
                    {icon}
                </div>
                <div>
                    <p className="text-sm text-white/60">{title}</p>
                    <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
                </div>
            </div>
        </div>
    )
}

function EngagementCard({icon, title, value, trend, color}: {
    icon: React.ReactNode,
    title: string,
    value: number,
    trend: string,
    color: ColorType
}) {
    const colorClasses: Record<ColorType, string> = {
        blue: 'bg-blue-500/10 text-blue-500',
        green: 'bg-green-500/10 text-green-500',
        orange: 'bg-[#fe3e00]/10 text-[#fe3e00]',
        purple: 'bg-purple-500/10 text-purple-500'
    }

    return (
        <div className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
                        {icon}
                    </div>
                    <div>
                        <p className="text-sm text-white/60">{title}</p>
                        <p className="text-2xl font-bold text-white">{value.toLocaleString()}</p>
                    </div>
                </div>
                <span className={`text-sm ${trend.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
          {trend}
        </span>
            </div>
        </div>
    )
}

function ActivityChart({data}: { data: UserStats['activityTrends'] }) {
    return (
        <div className="w-full h-full">
            {/* Implement your chart library here (e.g., Chart.js, Recharts) */}
            <div className="text-white/60 text-center py-8">
                Activity Trends Chart (Implement with your preferred chart library)
            </div>
        </div>
    )
}

function PieChartComponent({data}: { data: { [key: string]: number } }) {
    return (
        <div className="w-full h-full">
            {/* Implement your chart library here */}
            <div className="text-white/60 text-center py-8">
                Pie Chart (Implement with your preferred chart library)
            </div>
        </div>
    )
}

function BarChartComponent({data}: { data: { [key: string]: number } }) {
    return (
        <div className="w-full h-full">
            {/* Implement your chart library here */}
            <div className="text-white/60 text-center py-8">
                Bar Chart (Implement with your preferred chart library)
            </div>
        </div>
    )
} 