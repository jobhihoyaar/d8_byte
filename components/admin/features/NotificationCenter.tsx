'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'warning' | 'success' | 'error'
  target: 'all' | 'admins' | 'premium'
  timestamp: number
  expiresAt: number
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [type, setType] = useState<'info' | 'warning' | 'success' | 'error'>('info')
  const [target, setTarget] = useState<'all' | 'admins' | 'premium'>('all')
  const [expireHours, setExpireHours] = useState('24')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const q = query(
      collection(firestore, 'notifications'),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notificationData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Notification[]

      // Filter out expired notifications
      const now = Date.now()
      const activeNotifications = notificationData.filter(n => n.expiresAt > now)
      
      setNotifications(activeNotifications)
    })

    return () => unsubscribe()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return

    setLoading(true)
    try {
      const now = Date.now()
      const expiresAt = now + (parseInt(expireHours) * 60 * 60 * 1000)

      await addDoc(collection(firestore, 'notifications'), {
        title,
        message,
        type,
        target,
        timestamp: now,
        expiresAt
      })

      // Reset form
      setTitle('')
      setMessage('')
      setType('info')
      setTarget('all')
      setExpireHours('24')
    } catch (error) {
      console.error('Error creating notification:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, 'notifications', id))
    } catch (error) {
      console.error('Error deleting notification:', error)
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          placeholder="Notification Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        
        <Textarea
          placeholder="Notification Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
        
        <div className="grid grid-cols-3 gap-4">
          <Select value={type} onValueChange={(value: 'info' | 'warning' | 'success' | 'error') => setType(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="success">Success</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>

          <Select value={target} onValueChange={(value: 'all' | 'admins' | 'premium') => setTarget(value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select Target" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              <SelectItem value="admins">Admins Only</SelectItem>
              <SelectItem value="premium">Premium Users</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="number"
            placeholder="Expires in (hours)"
            value={expireHours}
            onChange={(e) => setExpireHours(e.target.value)}
            min="1"
            required
          />
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Notification'}
        </Button>
      </form>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{notification.title}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      notification.type === 'info' ? 'bg-blue-100 text-blue-800' :
                      notification.type === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                      notification.type === 'success' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {notification.type}
                    </span>
                    <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                      {notification.target}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                    <span>Created: {new Date(notification.timestamp).toLocaleString()}</span>
                    <span>Expires: {new Date(notification.expiresAt).toLocaleString()}</span>
                  </div>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteNotification(notification.id)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
} 