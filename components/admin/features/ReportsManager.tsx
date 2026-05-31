'use client'

import { useState, useEffect } from 'react'
import { firestore } from '@/lib/firebaseConfig'
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Pencil, Trash2, Plus, AlertCircle } from 'lucide-react'

interface Report {
  id: string
  title: string
  content: string
  type: 'user' | 'content' | 'system'
  status: 'pending' | 'investigating' | 'resolved' | 'dismissed'
  timestamp: number
  updatedAt?: number
}

export default function ReportsManager() {
  const [reports, setReports] = useState<Report[]>([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [type, setType] = useState<'user' | 'content' | 'system'>('user')
  const [status, setStatus] = useState<'pending' | 'investigating' | 'resolved' | 'dismissed'>('pending')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  useEffect(() => {
    const q = query(
      collection(firestore, 'reports'),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Report[]
      
      setReports(reportData)
    })

    return () => unsubscribe()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return

    setLoading(true)
    try {
      if (editingId) {
        await updateDoc(doc(firestore, 'reports', editingId), {
          title,
          content,
          type,
          status,
          updatedAt: Date.now()
        })
        setEditingId(null)
      } else {
        await addDoc(collection(firestore, 'reports'), {
          title,
          content,
          type,
          status,
          timestamp: Date.now()
        })
      }

      // Reset form
      setTitle('')
      setContent('')
      setType('user')
      setStatus('pending')
    } catch (error) {
      console.error('Error managing report:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteReport = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return
    
    try {
      await deleteDoc(doc(firestore, 'reports', id))
    } catch (error) {
      console.error('Error deleting report:', error)
    }
  }

  const updateStatus = async (id: string, newStatus: 'pending' | 'investigating' | 'resolved' | 'dismissed') => {
    try {
      await updateDoc(doc(firestore, 'reports', id), {
        status: newStatus,
        updatedAt: Date.now()
      })
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleEdit = (report: Report) => {
    setEditingId(report.id)
    setTitle(report.title)
    setContent(report.content)
    setType(report.type)
    setStatus(report.status)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'text-yellow-500'
      case 'investigating': return 'text-blue-500'
      case 'resolved': return 'text-green-500'
      case 'dismissed': return 'text-gray-500'
      default: return 'text-white'
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="p-6 rounded-lg bg-black/20 border border-white/10">
        <h2 className="text-xl font-semibold mb-4 text-white">
          {editingId ? 'Edit Report' : 'Create New Report'}
        </h2>
        <div className="space-y-4">
          <Input
            placeholder="Report Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="bg-white/5 border-white/10 text-white"
          />
          
          <Textarea
            placeholder="Report Details"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="bg-white/5 border-white/10 text-white min-h-[100px]"
          />
          
          <div className="grid grid-cols-2 gap-4">
            <Select value={type} onValueChange={(value: 'user' | 'content' | 'system') => setType(value)}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">User Report</SelectItem>
                <SelectItem value="content">Content Report</SelectItem>
                <SelectItem value="system">System Issue</SelectItem>
              </SelectContent>
            </Select>

            <Select value={status} onValueChange={(value: 'pending' | 'investigating' | 'resolved' | 'dismissed') => setStatus(value)}>
              <SelectTrigger className="bg-white/5 border-white/10 text-white">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="dismissed">Dismissed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="bg-[#fe3e00] hover:bg-[#fe3e00]/90">
              <Plus className="w-4 h-4 mr-2" />
              {loading ? 'Saving...' : editingId ? 'Update Report' : 'Create Report'}
            </Button>
            {editingId && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setEditingId(null)
                  setTitle('')
                  setContent('')
                  setType('user')
                  setStatus('pending')
                }}
              >
                Cancel Edit
              </Button>
            )}
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {reports.map((report) => (
          <div
            key={report.id}
            className="p-6 rounded-lg bg-black/20 border border-white/10 hover:bg-black/30 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-[#fe3e00]" />
                  <h3 className="text-lg font-semibold text-white">{report.title}</h3>
                </div>
                <p className="text-white/60">{report.content}</p>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-white/40">
                    {new Date(report.timestamp).toLocaleString()}
                  </span>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white/60">Type:</span>
                      <span className="text-sm text-white capitalize">{report.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-white/60">Status:</span>
                      <Select
                        value={report.status}
                        onValueChange={(value: 'pending' | 'investigating' | 'resolved' | 'dismissed') => updateStatus(report.id, value)}
                      >
                        <SelectTrigger className="h-8 bg-white/5 border-white/10">
                          <SelectValue className={getStatusColor(report.status)} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="investigating">Investigating</SelectItem>
                          <SelectItem value="resolved">Resolved</SelectItem>
                          <SelectItem value="dismissed">Dismissed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(report)}
                  className="hover:bg-white/5"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteReport(report.id)}
                  className="hover:bg-red-500/10 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
        {reports.length === 0 && (
          <div className="text-center py-12 text-white/40">
            No reports yet.
          </div>
        )}
      </div>
    </div>
  )
} 