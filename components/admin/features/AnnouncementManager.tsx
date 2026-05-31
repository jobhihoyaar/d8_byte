"use client"

import { useState, useEffect } from "react"
import { collection, query, orderBy, getDocs, addDoc, deleteDoc, doc, updateDoc, Timestamp } from "firebase/firestore"
import { db } from "@/lib/firebaseConfig"
import { Megaphone, Plus, Pencil, Trash2, X, Check } from "lucide-react"
import { format } from 'date-fns'
import { toast } from 'sonner'

interface Announcement {
  id: string
  title: string
  content: string
  timestamp: any
  priority: 'low' | 'medium' | 'high'
}

export default function AnnouncementsManagement() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    priority: "low" as 'low' | 'medium' | 'high'
  })

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      setLoading(true)
      const announcementsRef = collection(db, "announcements")
      const q = query(announcementsRef, orderBy("timestamp", "desc"))
      const snapshot = await getDocs(q)
      
      const announcementsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp || doc.data().createdAt || Timestamp.now() // Handle both timestamp fields
      })) as Announcement[]

      // Remove duplicates based on ID
      const uniqueAnnouncements = Array.from(new Map(announcementsData.map(item => [item.id, item])).values())
      setAnnouncements(uniqueAnnouncements)
    } catch (error) {
      console.error("Error fetching announcements:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingId) {
        // Update existing announcement
        await updateDoc(doc(db, "announcements", editingId), {
          title: formData.title,
          content: formData.content,
          priority: formData.priority,
          updatedAt: Timestamp.now()
        })

        setAnnouncements(prev => prev.map(ann => 
          ann.id === editingId 
            ? { ...ann, ...formData }
            : ann
        ))
      } else {
        // Add new announcement
        const docRef = await addDoc(collection(db, "announcements"), {
          ...formData,
          timestamp: Timestamp.now()
        })

        setAnnouncements(prev => [{
          id: docRef.id,
          ...formData,
          timestamp: Timestamp.now()
        }, ...prev])
      }

      setShowAddModal(false)
      setEditingId(null)
      setFormData({ title: "", content: "", priority: "low" })
      toast.success('Announcement updated successfully')
    } catch (error) {
      console.error("Error saving announcement:", error)
      toast.error('Failed to update announcement')
    }
  }

  const handleEdit = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      priority: announcement.priority
    })
    setEditingId(announcement.id)
    setShowAddModal(true)
  }

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this announcement?")) {
      try {
        await deleteDoc(doc(db, "announcements", id))
        setAnnouncements(prev => prev.filter(ann => ann.id !== id))
        toast.success('Announcement deleted successfully')
      } catch (error) {
        console.error("Error deleting announcement:", error)
        toast.error('Failed to delete announcement')
      }
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#fe3e00]"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Announcements</h1>
          <p className="text-white/60">Manage platform announcements</p>
        </div>
        <button
          onClick={() => {
            setFormData({ title: "", content: "", priority: "low" })
            setEditingId(null)
            setShowAddModal(true)
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fe3e00] text-white hover:bg-[#fe3e00]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Announcement
        </button>
      </div>

      {/* Announcements List */}
      <div className="grid grid-cols-1 gap-6">
        {announcements.map((announcement) => (
          <div
            key={announcement.id}
            className="p-6 rounded-xl bg-white/5 hover:bg-white/10 transition-all duration-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-[#fe3e00]/10">
                  <Megaphone className="w-5 h-5 text-[#fe3e00]" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-white flex items-center gap-3">
                    {announcement.title}
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      announcement.priority === 'high' 
                        ? 'bg-red-500/10 text-red-500'
                        : announcement.priority === 'medium'
                        ? 'bg-yellow-500/10 text-yellow-500'
                        : 'bg-green-500/10 text-green-500'
                    }`}>
                      {announcement.priority.charAt(0).toUpperCase() + announcement.priority.slice(1)} Priority
                    </span>
                  </h3>
                  <p className="mt-2 text-white/60">{announcement.content}</p>
                  <p className="mt-4 text-sm text-white/40">
                    Posted on {format(announcement.timestamp?.toDate(), 'MMM d, yyyy h:mm a')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(announcement)}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(announcement.id)}
                  className="p-2 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {announcements.length === 0 && (
          <div className="text-center py-12 text-white/40">
            No announcements yet. Create one to get started.
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#1a1a1a] rounded-xl w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="text-lg font-medium text-white">
                {editingId ? 'Edit Announcement' : 'New Announcement'}
              </h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm text-white/60 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00]"
                  placeholder="Enter announcement title"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Content</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  className="w-full px-4 py-2 rounded-lg bg-white/5 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#fe3e00] min-h-[120px]"
                  placeholder="Enter announcement content"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-2">Priority</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: 'low', label: 'Low', color: 'bg-green-500/10 text-green-500 border-green-500/20' },
                    { value: 'medium', label: 'Medium', color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
                    { value: 'high', label: 'High', color: 'bg-red-500/10 text-red-500 border-red-500/20' }
                  ].map((priority) => (
                    <button
                      key={priority.value}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, priority: priority.value as 'low' | 'medium' | 'high' }))}
                      className={`relative flex items-center justify-center gap-2 px-4 py-3 rounded-lg border transition-all duration-200 ${
                        formData.priority === priority.value
                          ? `${priority.color} border-opacity-100`
                          : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      <div className={`w-2 h-2 rounded-full ${
                        priority.value === 'low' ? 'bg-green-500' :
                        priority.value === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                      }`} />
                      {priority.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 text-white hover:bg-white/10 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#fe3e00] text-white hover:bg-[#fe3e00]/90 transition-colors"
                >
                  <Check className="w-4 h-4" />
                  {editingId ? 'Update' : 'Create'} Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
} 