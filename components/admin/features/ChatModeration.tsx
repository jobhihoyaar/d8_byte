'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, query, orderBy, limit, onSnapshot, deleteDoc, doc, getDoc, where, QueryConstraint } from 'firebase/firestore'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/use-toast'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CalendarIcon } from 'lucide-react'

interface ChatMessage {
  id: string
  senderId: string
  text: string
  timestamp: any // Firebase timestamp
  userName?: string
}

type DateRange = 'all' | 'today' | 'week' | 'month'

export default function ChatModeration() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [filterText, setFilterText] = useState('')
  const [messageToDelete, setMessageToDelete] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<DateRange>('all')

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A'
    
    // Handle Firestore Timestamp
    if (timestamp.toDate) {
      return timestamp.toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    
    // Handle regular timestamps
    if (typeof timestamp === 'number') {
      return new Date(timestamp).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    }

    return 'Invalid Date'
  }

  const getDateRangeFilter = () => {
    const now = new Date()
    switch (dateRange) {
      case 'today':
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        return where('timestamp', '>=', startOfDay)
      case 'week':
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        return where('timestamp', '>=', weekAgo)
      case 'month':
        const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        return where('timestamp', '>=', monthAgo)
      default:
        return null
    }
  }

  useEffect(() => {
    const dateFilter = getDateRangeFilter()
    const queryConstraints: QueryConstraint[] = [
      orderBy('timestamp', 'desc'),
      limit(100)
    ]
    if (dateFilter) {
      queryConstraints.unshift(dateFilter)
    }

    const q = query(
      collection(firestore, 'globalChat'),
      ...queryConstraints
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      try {
        const messagesWithUserData = await Promise.all(
          snapshot.docs.map(async (docSnapshot) => {
            const messageData = docSnapshot.data()
            let userName = 'Unknown User'

            try {
              const userDocRef = doc(firestore, 'users', messageData.senderId)
              const userDoc = await getDoc(userDocRef)
              if (userDoc.exists()) {
                userName = userDoc.data().name || 'Unknown User'
              }
            } catch (error) {
              console.error('Error fetching user data:', error)
            }

            return {
              id: docSnapshot.id,
              ...messageData,
              userName,
              timestamp: messageData.timestamp
            } as ChatMessage
          })
        )

        setMessages(messagesWithUserData)
      } catch (error) {
        console.error('Error fetching messages:', error)
        toast({
          title: 'Error',
          description: 'Failed to load messages. Please try again.',
          variant: 'destructive'
        })
      } finally {
        setLoading(false)
      }
    })

    return () => unsubscribe()
  }, [dateRange])

  const deleteMessage = async (messageId: string) => {
    try {
      await deleteDoc(doc(firestore, 'globalChat', messageId))
      toast({
        title: 'Success',
        description: 'Message deleted successfully',
        variant: 'default'
      })
    } catch (error) {
      console.error('Error deleting message:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete message. Please try again.',
        variant: 'destructive'
      })
    }
    setMessageToDelete(null)
  }

  const filteredMessages = messages.filter(message =>
    message.text.toLowerCase().includes(filterText.toLowerCase()) ||
    (message.userName !== undefined && message.userName.toLowerCase().includes(filterText.toLowerCase()))
  )

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-[300px]" />
          <Skeleton className="h-6 w-[150px]" />
        </div>
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-6 w-[200px]" />
                  <Skeleton className="h-4 w-[300px]" />
                </div>
                <Skeleton className="h-9 w-[70px]" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Input
          placeholder="Filter messages or users..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="max-w-sm"
        />
        <Select value={dateRange} onValueChange={(value: DateRange) => setDateRange(value)}>
          <SelectTrigger className="w-[180px] bg-white dark:bg-black border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <CalendarIcon className="h-4 w-4" />
              <SelectValue placeholder="Select date range" />
            </div>
          </SelectTrigger>
          <SelectContent className="bg-white dark:bg-black border-gray-200 dark:border-gray-800">
            <SelectItem value="all" className="text-gray-900 dark:text-gray-100">All Time</SelectItem>
            <SelectItem value="today" className="text-gray-900 dark:text-gray-100">Today</SelectItem>
            <SelectItem value="week" className="text-gray-900 dark:text-gray-100">Last 7 Days</SelectItem>
            <SelectItem value="month" className="text-gray-900 dark:text-gray-100">Last 30 Days</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          Showing {filteredMessages.length} messages
        </span>
      </div>

      <div className="space-y-4">
        {filteredMessages.map((message) => (
          <Card key={message.id} className="transition-all duration-200 hover:shadow-md">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{message.userName || 'Anonymous'}</span>
                    <span className="text-sm text-muted-foreground">
                      {formatDate(message.timestamp)}
                    </span>
                  </div>
                  <p className="mt-1 text-pretty">{message.text}</p>
                </div>
                <Button
                  className="bg-[#fe3e00] hover:bg-[#fe3e00]/90 transition-colors"
                  size="sm"
                  onClick={() => setMessageToDelete(message.id)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <AlertDialog open={!!messageToDelete} onOpenChange={() => setMessageToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This message will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-[#fe3e00] hover:bg-[#fe3e00]/90"
              onClick={() => messageToDelete && deleteMessage(messageToDelete)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
} 