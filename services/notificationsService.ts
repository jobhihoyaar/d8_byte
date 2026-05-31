import { collection, addDoc, Timestamp, doc, updateDoc, query, where, getDocs, writeBatch } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { onSnapshot } from "firebase/firestore"
import { orderBy } from "firebase/firestore"

export interface Notification {
  id: string
  type: 'subscription' | 'profile' | 'warning' | 'error' | 'success'
  title: string
  description: string
  read: boolean
  createdAt: Timestamp
  userId?: string
}

export const createNotification = async (notification: Omit<Notification, 'id' | 'createdAt'>) => {
  try {
    const docRef = await addDoc(collection(db, 'notifications'), {
      ...notification,
      createdAt: Timestamp.now(),
      read: false
    })
    return docRef.id
  } catch (error) {
    console.error('Error creating notification:', error)
    throw error
  }
}

export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const notificationRef = doc(db, 'notifications', notificationId)
    await updateDoc(notificationRef, { read: true })
  } catch (error) {
    console.error('Error marking notification as read:', error)
    throw error
  }
}

export const markAllNotificationsAsRead = async (userId: string) => {
  try {
    const notificationsRef = collection(db, 'notifications')
    const q = query(
      notificationsRef,
      where('userId', '==', userId),
      where('read', '==', false)
    )
    const querySnapshot = await getDocs(q)
    const batch = writeBatch(db)
    
    querySnapshot.forEach((doc) => {
      batch.update(doc.ref, { read: true })
    })
    
    await batch.commit()
  } catch (error) {
    console.error('Error marking all notifications as read:', error)
    throw error
  }
}

export const subscribeToNotifications = (userId: string, callback: (notifications: Notification[]) => void) => {
  const notificationsRef = collection(db, 'notifications')
  const q = query(
    notificationsRef,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )

  return onSnapshot(q, (snapshot) => {
    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Notification[]
    callback(notifications)
  })
}

// Listen for new profiles and subscriptions
export const setupNotificationListeners = () => {
  // Listen for new profiles
  const profilesRef = collection(db, 'users')
  onSnapshot(profilesRef, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const userData = change.doc.data()
        createNotification({
          type: 'profile',
          title: 'New User Profile',
          description: `New user ${userData.displayName || 'Anonymous'} has joined`,
          read: false,
          userId: 'admin' // This will be received by admin
        })
      }
    })
  })

  // Listen for new subscriptions
  const subscriptionsRef = collection(db, 'subscriptions')
  onSnapshot(subscriptionsRef, (snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === 'added') {
        const subscriptionData = change.doc.data()
        createNotification({
          type: 'subscription',
          title: 'New Subscription',
          description: `User ${subscriptionData.userName || 'Anonymous'} has subscribed to ${subscriptionData.plan}`,
          read: false,
          userId: 'admin' // This will be received by admin
        })
      }
    })
  })
} 