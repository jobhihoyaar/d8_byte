'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, query, orderBy, limit, onSnapshot, DocumentData } from 'firebase/firestore'
import { User, Calendar, MapPin, Mail, Phone, Clock, Info } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface UserProfile {
  id: string
  displayName: string
  email: string
  photoURL?: string
  createdAt: any
  lastActive: any
  phoneNumber?: string
  location?: string
  bio?: string
  interests?: string[]
  mbtiType?: string
  age?: number
  gender?: string
  relationshipStatus?: string
}

export default function UserProfiles() {
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(firestore, 'users'),
      orderBy('createdAt', 'desc'),
      limit(50)
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData: UserProfile[] = []
      
      snapshot.docs.forEach((doc) => {
        const userData = doc.data() as UserProfile
        userData.id = doc.id
        usersData.push(userData)
      })
      
      setUsers(usersData)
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
        {users.map((user) => (
          <div 
            key={user.id} 
            className="flex items-start gap-3 group hover:bg-white/5 p-2 rounded-lg transition-colors"
          >
            {user.photoURL ? (
              <img 
                src={user.photoURL} 
                alt={user.displayName}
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
                  {user.displayName}
                </p>
                <div className="flex items-center gap-1 text-xs text-white/40">
                  <Calendar className="w-3 h-3" />
                  {user.createdAt ? formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true }) : 'Unknown'}
                </div>
              </div>
              <div className="mt-1 space-y-1">
                <div className="flex items-center gap-2 text-xs text-white/60">
                  <Mail className="w-3 h-3" />
                  <span className="truncate">{user.email}</span>
                </div>
                {user.location && (
                  <div className="flex items-center gap-2 text-xs text-white/60">
                    <MapPin className="w-3 h-3" />
                    <span>{user.location}</span>
                  </div>
                )}
                {user.mbtiType && (
                  <div className="flex items-center gap-2 text-xs text-white/60">
                    <Info className="w-3 h-3" />
                    <span>MBTI: {user.mbtiType}</span>
                  </div>
                )}
                {user.lastActive && (
                  <div className="flex items-center gap-2 text-xs text-white/40">
                    <Clock className="w-3 h-3" />
                    <span>Last active: {formatDistanceToNow(user.lastActive.toDate(), { addSuffix: true })}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
} 