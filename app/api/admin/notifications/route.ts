import { NextResponse } from 'next/server'
import { ref, get, query, orderByChild, limitToLast } from 'firebase/database'
import { realtimeDB } from '@/lib/firebaseConfig'

export async function GET() {
  try {
    // Get notifications from Firebase
    const notificationsRef = ref(realtimeDB, 'notifications')
    const notificationsQuery = query(
      notificationsRef,
      orderByChild('timestamp'),
      limitToLast(10)
    )
    const snapshot = await get(notificationsQuery)
    const notificationsData = snapshot.val() || {}

    // Transform notifications into the required format
    const notifications = Object.entries(notificationsData).map(([id, data]: [string, any]) => {
      const timestamp = new Date(data.timestamp)
      const now = new Date()
      const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60))
      
      let timeString
      if (diffInMinutes < 60) {
        timeString = `${diffInMinutes} minutes ago`
      } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60)
        timeString = `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
      } else {
        timeString = timestamp.toLocaleDateString()
      }

      return {
        id,
        title: data.title || 'Notification',
        description: data.message || data.description,
        time: timeString,
        isUnread: !data.read,
        type: data.type
      }
    }).reverse()

    return NextResponse.json(notifications)
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
} 