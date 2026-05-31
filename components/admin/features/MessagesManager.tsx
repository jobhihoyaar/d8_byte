"use client"

import { useState, useEffect } from 'react'
import { collection, query, orderBy, onSnapshot, deleteDoc, doc, where } from 'firebase/firestore'
import { firestore } from '@/lib/firebaseConfig'
import { Search, Filter, Trash2, AlertCircle } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface Message {
  id: string
  text: string
  senderId: string
  userName: string
  userPhoto: string
  timestamp: any
}

interface Filters {
  date: string
  user: string
}

export default function MessagesManager() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredMessages, setFilteredMessages] = useState<Message[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    date: 'all',
    user: ''
  })

  useEffect(() => {
    try {
      const messagesRef = collection(firestore, 'globalChat')
      let q = query(messagesRef, orderBy('timestamp', 'desc'))

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const messageData: Message[] = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          if (data) {
            messageData.push({
              id: doc.id,
              text: data.text || '',
              senderId: data.senderId || '',
              userName: data.userName || 'Unknown User',
              userPhoto: data.userPhoto || '',
              timestamp: data.timestamp || new Date()
            })
          }
        })
        setMessages(messageData)
        setFilteredMessages(messageData)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (error) {
      console.error('Error fetching messages:', error)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let filtered = [...messages]

    // Apply search filter
    if (searchTerm) {
      const searchTermLower = searchTerm.toLowerCase()
      filtered = filtered.filter((message) => {
        const text = message?.text?.toLowerCase() || ''
        const userName = message?.userName?.toLowerCase() || ''
        return text.includes(searchTermLower) || userName.includes(searchTermLower)
      })
    }

    // Apply date filter
    if (filters.date !== 'all') {
      const now = new Date()
      filtered = filtered.filter((message) => {
        const messageDate = message.timestamp?.toDate()
        if (!messageDate) return false

        switch (filters.date) {
          case 'today':
            return messageDate.toDateString() === now.toDateString()
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            return messageDate >= weekAgo
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            return messageDate >= monthAgo
          default:
            return true
        }
      })
    }

    // Apply user filter
    if (filters.user) {
      const userFilter = filters.user.toLowerCase()
      filtered = filtered.filter(message => 
        message.userName.toLowerCase().includes(userFilter)
      )
    }

    setFilteredMessages(filtered)
  }, [searchTerm, messages, filters])

  const formatDate = (timestamp: any) => {
    try {
      if (!timestamp || !timestamp.toDate) return 'Invalid date'
      return format(timestamp.toDate(), 'MMM d, yyyy h:mm a')
    } catch (error) {
      return 'Invalid date'
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    try {
      if (!confirm('Are you sure you want to delete this message?')) return

      await deleteDoc(doc(firestore, 'globalChat', messageId))
      toast.success('Message deleted successfully')
    } catch (error) {
      console.error('Error deleting message:', error)
      toast.error('Failed to delete message')
    }
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Messages Management</h1>
          <p className="text-gray-400">Monitor and manage user conversations from global chat</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50 w-[300px]"
            />
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-white transition-colors ${
              showFilters 
                ? 'bg-[#fe3e00] border-[#fe3e00] hover:bg-[#fe3e00]/90' 
                : 'bg-black/20 border-white/10 hover:bg-black/30'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 bg-black/20 border border-white/10 rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Date Range</label>
              <select
                value={filters.date}
                onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value }))}
                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Filter by User</label>
              <input
                type="text"
                placeholder="Enter username..."
                value={filters.user}
                onChange={(e) => setFilters(prev => ({ ...prev, user: e.target.value }))}
                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
              />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse bg-black/20 rounded-lg p-4 h-24" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredMessages.map((message) => (
            <div
              key={message.id}
              className="bg-black/20 border border-white/10 rounded-lg p-4 hover:bg-black/30 transition-colors group"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {message.userPhoto ? (
                    <img 
                      src={message.userPhoto} 
                      alt={message.userName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#fe3e00]/10 flex items-center justify-center">
                      <span className="text-[#fe3e00] text-lg font-medium">
                        {message.userName[0]?.toUpperCase() || '?'}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3 className="font-medium text-white">{message.userName || 'Unknown User'}</h3>
                    <p className="text-gray-400 mt-1">{message.text || 'No content'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-gray-500">
                    {formatDate(message.timestamp)}
                  </div>
                  <button
                    onClick={() => handleDeleteMessage(message.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredMessages.length === 0 && (
        <div className="text-center py-12 bg-black/20 border border-white/10 rounded-lg">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-400">No messages found</p>
        </div>
      )}
    </div>
  )
} 