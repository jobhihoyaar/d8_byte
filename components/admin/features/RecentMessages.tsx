'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, query, orderBy, limit, onSnapshot, doc, getDoc, DocumentData } from 'firebase/firestore'
import { User, Clock, MessageSquare } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface Message {
  id: string
  content: string
  senderId: string
  timestamp: any
  senderName?: string
  senderPhoto?: string
  type: 'text' | 'image' | 'file'
}

interface UserData {
  displayName?: string
  photoURL?: string
}

export default function RecentMessages() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Query the global chat collection
    const q = query(
      collection(firestore, 'chats', 'global', 'messages'),
      orderBy('timestamp', 'desc'),
      limit(50)
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const messagesData: Message[] = []
      
      for (const docSnapshot of snapshot.docs) {
        const messageData = docSnapshot.data() as Message
        messageData.id = docSnapshot.id

        try {
          // Get sender details from users collection
          const senderDoc = await getDoc(doc(firestore, 'users', messageData.senderId))
          if (senderDoc.exists()) {
            const senderData = senderDoc.data() as UserData
            messageData.senderName = senderData.displayName || 'Unknown User'
            messageData.senderPhoto = senderData.photoURL || ''
          }
        } catch (error) {
          console.error('Error fetching sender data:', error)
          messageData.senderName = 'Unknown User'
          messageData.senderPhoto = ''
        }

        messagesData.push(messageData)
      }
      
      setMessages(messagesData)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="p-3 rounded-lg bg-black/20 border border-white/10">
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/5"></div>
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-white/5 rounded w-1/4"></div>
                <div className="h-3 bg-white/5 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-3 rounded-lg bg-black/20 border border-white/10">
      <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {messages.map((message) => (
          <div 
            key={message.id} 
            className="flex items-start gap-3 group hover:bg-white/5 p-2 rounded-lg transition-colors"
          >
            {message.senderPhoto ? (
              <img 
                src={message.senderPhoto} 
                alt={message.senderName}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#fe3e00]/10 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-[#fe3e00]" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-white truncate">
                  {message.senderName}
                </p>
                <div className="flex items-center gap-1 text-xs text-white/40">
                  <Clock className="w-3 h-3" />
                  {message.timestamp ? formatDistanceToNow(message.timestamp.toDate(), { addSuffix: true }) : 'Just now'}
                </div>
              </div>
              <p className="text-sm text-white/60 truncate">
                {message.type === 'text' ? message.content : `Sent ${message.type}`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 