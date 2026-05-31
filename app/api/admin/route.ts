import { NextResponse } from 'next/server'
import { getDatabase, ref, get, query, orderByChild, limitToLast } from 'firebase/database'
import { realtimeDB } from '@/lib/firebaseConfig'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    switch (type) {
      case 'user-activity':
        // Get online users count for the last 7 days
        const onlineUsersRef = ref(realtimeDB, 'onlineUsers')
        const onlineUsersSnapshot = await get(onlineUsersRef)
        const onlineUsersData = onlineUsersSnapshot.val() || {}
        
        // Convert to daily active users format
        const today = new Date()
        const userActivityData = Array.from({ length: 7 }, (_, i) => {
          const date = new Date(today)
          date.setDate(date.getDate() - i)
          const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
          return {
            name: dayName,
            users: Object.keys(onlineUsersData).length || 0
          }
        }).reverse()

        return NextResponse.json(userActivityData)

      case 'matches-distribution':
        // Get users and their matches
        const usersRef = ref(realtimeDB, 'users')
        const usersSnapshot = await get(usersRef)
        const usersData = usersSnapshot.val() || {}
        
        // Calculate age distribution of matches
        const ageGroups = {
          '18-24': 0,
          '25-34': 0,
          '35-44': 0,
          '45+': 0
        }

        Object.values(usersData).forEach((user: any) => {
          if (user.age) {
            if (user.age >= 18 && user.age <= 24) ageGroups['18-24']++
            else if (user.age >= 25 && user.age <= 34) ageGroups['25-34']++
            else if (user.age >= 35 && user.age <= 44) ageGroups['35-44']++
            else if (user.age >= 45) ageGroups['45+']++
          }
        })

        const matchesData = Object.entries(ageGroups).map(([name, value]) => ({
          name,
          value: (value / Object.keys(usersData).length) * 100
        }))

        return NextResponse.json(matchesData)

      case 'engagement':
        // Get messages and matches data
        const messagesRef = ref(realtimeDB, 'messages')
        const likesRef = ref(realtimeDB, 'likes')
        
        const [messagesSnapshot, likesSnapshot] = await Promise.all([
          get(messagesRef),
          get(likesRef)
        ])

        const messagesData = messagesSnapshot.val() || {}
        const likesData = likesSnapshot.val() || {}
        
        // Calculate monthly engagement
        const last5Months = Array.from({ length: 5 }, (_, i) => {
          const date = new Date()
          date.setMonth(date.getMonth() - i)
          return date.toLocaleDateString('en-US', { month: 'short' })
        }).reverse()

        const engagementData = last5Months.map(month => ({
          name: month,
          messages: Object.keys(messagesData).length || 0,
          matches: Object.keys(likesData).length || 0
        }))

        return NextResponse.json(engagementData)

      case 'stats':
        // Get current stats from all collections
        const [
          totalUsersSnapshot,
          totalLikesSnapshot,
          totalMessagesSnapshot,
          recentUsersSnapshot
        ] = await Promise.all([
          get(ref(realtimeDB, 'users')),
          get(ref(realtimeDB, 'likes')),
          get(ref(realtimeDB, 'messages')),
          get(query(ref(realtimeDB, 'users'), orderByChild('createdAt'), limitToLast(10)))
        ])

        const totalUsers = Object.keys(totalUsersSnapshot.val() || {}).length
        const totalLikes = Object.keys(totalLikesSnapshot.val() || {}).length
        const totalMessages = Object.keys(totalMessagesSnapshot.val() || {}).length
        const newSignups = Object.keys(recentUsersSnapshot.val() || {}).length

        const stats = [
          {
            label: "Total Users",
            value: totalUsers.toString(),
            change: "+12%",
            icon: "Users",
            color: "#fe3e00",
          },
          {
            label: "Active Matches",
            value: totalLikes.toString(),
            change: "+8%",
            icon: "Heart",
            color: "#ff6b44",
          },
          {
            label: "Messages Today",
            value: totalMessages.toString(),
            change: "+15%",
            icon: "MessageCircle",
            color: "#ff9777",
          },
          {
            label: "New Signups",
            value: newSignups.toString(),
            change: "+5%",
            icon: "UserCheck",
            color: "#ffc4b0",
          },
        ]

        return NextResponse.json(stats)

      default:
        return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 })
    }
  } catch (error) {
    console.error('Error fetching admin data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 