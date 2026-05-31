'use client'

import { useState, useEffect } from 'react'
import { collection, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { firestore } from '@/lib/firebaseConfig'
import { Search, Filter, Trash2, Edit2, X } from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

interface User {
  id: string
  displayName: string
  email: string
  location: string
  mbti: string
  photoURL: string
  role: string
  status: string
  premium: boolean
}

interface Filters {
  role: string
  status: string
  premium: string
}

export default function DatabasePage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredUsers, setFilteredUsers] = useState<User[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState<Filters>({
    role: 'all',
    status: 'all',
    premium: 'all'
  })
  const [editingUser, setEditingUser] = useState<User | null>(null)

  useEffect(() => {
    try {
      const usersRef = collection(firestore, 'users')
      const q = query(usersRef, orderBy('displayName'))

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const userData: User[] = []
        snapshot.forEach((doc) => {
          const data = doc.data()
          if (data) {
            userData.push({
              id: doc.id,
              displayName: data.displayName || 'No Name',
              email: data.email || '',
              location: data.location || 'Unknown',
              mbti: data.mbti || 'Not Set',
              photoURL: data.photoURL || '',
              role: data.role || 'user',
              status: data.status || 'active',
              premium: data.premium || false
            })
          }
        })
        setUsers(userData)
        setFilteredUsers(userData)
        setLoading(false)
      })

      return () => unsubscribe()
    } catch (error) {
      console.error('Error fetching users:', error)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let filtered = [...users]

    // Apply search filter
    if (searchTerm) {
      const searchTermLower = searchTerm.toLowerCase()
      filtered = filtered.filter((user) => {
        const displayName = user?.displayName?.toLowerCase() || ''
        const email = user?.email?.toLowerCase() || ''
        return displayName.includes(searchTermLower) || email.includes(searchTermLower)
      })
    }

    // Apply role filter
    if (filters.role !== 'all') {
      filtered = filtered.filter(user => user.role === filters.role)
    }

    // Apply status filter
    if (filters.status !== 'all') {
      filtered = filtered.filter(user => user.status === filters.status)
    }

    // Apply premium filter
    if (filters.premium !== 'all') {
      filtered = filtered.filter(user => 
        filters.premium === 'premium' ? user.premium : !user.premium
      )
    }

    setFilteredUsers(filtered)
  }, [searchTerm, users, filters])

  const handleDeleteUser = async (userId: string) => {
    try {
      if (!confirm('Are you sure you want to delete this user?')) return

      await deleteDoc(doc(firestore, 'users', userId))
      toast.success('User deleted successfully')
    } catch (error) {
      console.error('Error deleting user:', error)
      toast.error('Failed to delete user')
    }
  }

  const handleUpdateUser = async (userId: string, data: Partial<User>) => {
    try {
      await updateDoc(doc(firestore, 'users', userId), data)
      setEditingUser(null)
      toast.success('User updated successfully')
    } catch (error) {
      console.error('Error updating user:', error)
      toast.error('Failed to update user')
    }
  }

  return (
    <div className="p-6 max-w-[1200px] mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">User Database</h1>
          <p className="text-gray-400">Manage all user profiles and settings</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search users..."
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Role</label>
              <select
                value={filters.role}
                onChange={(e) => setFilters(prev => ({ ...prev, role: e.target.value }))}
                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="all" className="bg-[#1a1a1a]">All Roles</option>
                <option value="user" className="bg-[#1a1a1a]">User</option>
                <option value="admin" className="bg-[#1a1a1a]">Admin</option>
                <option value="moderator" className="bg-[#1a1a1a]">Moderator</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="all" className="bg-[#1a1a1a]">All Status</option>
                <option value="active" className="bg-[#1a1a1a]">Active</option>
                <option value="inactive" className="bg-[#1a1a1a]">Inactive</option>
                <option value="banned" className="bg-[#1a1a1a]">Banned</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Account Type</label>
              <select
                value={filters.premium}
                onChange={(e) => setFilters(prev => ({ ...prev, premium: e.target.value }))}
                className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="all" className="bg-[#1a1a1a]">All Users</option>
                <option value="premium" className="bg-[#1a1a1a]">Premium</option>
                <option value="free" className="bg-[#1a1a1a]">Free</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-black/20 rounded-lg p-4 h-48" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="bg-black/20 border border-white/10 rounded-lg p-4 hover:bg-black/30 transition-colors group"
            >
              <div className="flex items-start gap-4">
                {user.photoURL ? (
                  <img 
                    src={user.photoURL} 
                    alt={user.displayName}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-[#fe3e00]/10 flex items-center justify-center">
                    <span className="text-[#fe3e00] text-xl font-medium">
                      {user.displayName[0]?.toUpperCase() || '?'}
                    </span>
                  </div>
                )}
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium text-white">{user.displayName}</h3>
                      <p className="text-gray-400 text-sm">{user.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingUser(user)}
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-[#fe3e00]/10 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4 text-[#fe3e00]" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      user.role === 'admin' 
                        ? 'bg-purple-500/10 text-purple-500'
                        : user.role === 'moderator'
                        ? 'bg-blue-500/10 text-blue-500'
                        : 'bg-green-500/10 text-green-500'
                    }`}>
                      {user.role}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      user.status === 'active'
                        ? 'bg-green-500/10 text-green-500'
                        : user.status === 'inactive'
                        ? 'bg-yellow-500/10 text-yellow-500'
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      {user.status}
                    </span>
                    {user.premium && (
                      <span className="px-2 py-1 rounded-full text-xs bg-[#fe3e00]/10 text-[#fe3e00]">
                        Premium
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm text-gray-400">
                    <p>Location: {user.location}</p>
                    <p>MBTI: {user.mbti}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filteredUsers.length === 0 && (
        <div className="text-center py-12 bg-black/20 border border-white/10 rounded-lg">
          <div className="w-12 h-12 rounded-full bg-black/40 mx-auto mb-4 flex items-center justify-center">
            <X className="w-6 h-6 text-gray-400" />
          </div>
          <p className="text-gray-400">No users found</p>
        </div>
      )}

      {editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold text-white mb-4">Edit User</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Role</label>
                <select
                  value={editingUser.role}
                  onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                >
                  <option value="user" className="bg-[#1a1a1a]">User</option>
                  <option value="admin" className="bg-[#1a1a1a]">Admin</option>
                  <option value="moderator" className="bg-[#1a1a1a]">Moderator</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Status</label>
                <select
                  value={editingUser.status}
                  onChange={(e) => setEditingUser({ ...editingUser, status: e.target.value })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-[#fe3e00]/50"
                  style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
                >
                  <option value="active" className="bg-[#1a1a1a]">Active</option>
                  <option value="inactive" className="bg-[#1a1a1a]">Inactive</option>
                  <option value="banned" className="bg-[#1a1a1a]">Banned</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Premium Status</label>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={editingUser.premium}
                      onChange={() => setEditingUser({ ...editingUser, premium: true })}
                      className="text-[#fe3e00] focus:ring-[#fe3e00]"
                    />
                    <span className="text-white">Premium</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={!editingUser.premium}
                      onChange={() => setEditingUser({ ...editingUser, premium: false })}
                      className="text-[#fe3e00] focus:ring-[#fe3e00]"
                    />
                    <span className="text-white">Free</span>
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-4 mt-6">
                <button
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white hover:bg-black/30 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateUser(editingUser.id, {
                    role: editingUser.role,
                    status: editingUser.status,
                    premium: editingUser.premium
                  })}
                  className="px-4 py-2 bg-[#fe3e00] rounded-lg text-white hover:bg-[#fe3e00]/90 transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 