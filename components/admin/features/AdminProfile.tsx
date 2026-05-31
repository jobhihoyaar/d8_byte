'use client'

import { useState, useEffect } from 'react'
import { firestore, auth } from '@/lib/firebaseConfig'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/components/ui/use-toast'
import { User, Settings, Mail, Phone, MapPin, Calendar } from 'lucide-react'

interface AdminData {
  displayName: string
  email: string
  phone: string
  location: string
  bio: string
  role: string
  joinedAt: number
  lastActive: number
}

export default function AdminProfile() {
  const [adminData, setAdminData] = useState<AdminData | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState<Partial<AdminData>>({})

  useEffect(() => {
    const fetchAdminData = async () => {
      const user = auth.currentUser
      if (!user) return

      try {
        const adminDoc = await getDoc(doc(firestore, 'users', user.uid))
        if (adminDoc.exists()) {
          setAdminData(adminDoc.data() as AdminData)
          setFormData(adminDoc.data() as AdminData)
        }
      } catch (error) {
        console.error('Error fetching admin data:', error)
        toast({
          title: 'Error',
          description: 'Failed to load admin profile',
          variant: 'destructive'
        })
      }
    }

    fetchAdminData()
  }, [])

  const handleInputChange = (field: keyof AdminData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!auth.currentUser) return

    setLoading(true)
    try {
      // Update Firestore document
      await updateDoc(doc(firestore, 'users', auth.currentUser.uid), {
        ...formData,
        lastActive: Date.now()
      })

      // Update Firebase Auth profile
      if (formData.displayName) {
        await updateProfile(auth.currentUser, {
          displayName: formData.displayName
        })
      }

      setAdminData(prev => ({
        ...prev!,
        ...formData
      }))
      setIsEditing(false)
      
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      })
    } catch (error) {
      console.error('Error updating profile:', error)
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive'
      })
    } finally {
      setLoading(false)
    }
  }

  if (!adminData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg bg-black/20 border border-white/10">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-[#fe3e00] flex items-center justify-center text-white text-2xl font-medium">
              {adminData.displayName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{adminData.displayName || 'Admin'}</h1>
              <p className="text-white/60">{adminData.role || 'Administrator'}</p>
            </div>
          </div>
          <Button
            onClick={() => setIsEditing(!isEditing)}
            variant="outline"
            className="hover:bg-white/5"
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Display Name</label>
                <Input
                  value={formData.displayName || ''}
                  onChange={(e) => handleInputChange('displayName', e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Email</label>
                <Input
                  value={formData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  type="email"
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Phone</label>
                <Input
                  value={formData.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Location</label>
                <Input
                  value={formData.location || ''}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-white/60">Bio</label>
              <Textarea
                value={formData.bio || ''}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className="bg-white/5 border-white/10 text-white min-h-[100px]"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="bg-[#fe3e00] hover:bg-[#fe3e00]/90">
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Display Name</p>
                  <p className="text-white">{adminData.displayName || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Email</p>
                  <p className="text-white">{adminData.email || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Phone</p>
                  <p className="text-white">{adminData.phone || 'Not set'}</p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <MapPin className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Location</p>
                  <p className="text-white">{adminData.location || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Settings className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Role</p>
                  <p className="text-white">{adminData.role || 'Administrator'}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-[#fe3e00]" />
                <div>
                  <p className="text-sm text-white/60">Joined</p>
                  <p className="text-white">{new Date(adminData.joinedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
            {adminData.bio && (
              <div className="col-span-2 mt-4">
                <p className="text-sm text-white/60 mb-2">Bio</p>
                <p className="text-white">{adminData.bio}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
} 