"use client"

import AnnouncementManager from '@/components/admin/features/AnnouncementManager'
import AdminGuard from '@/components/admin/AdminGuard'

export default function AnnouncementsPage() {
  return (
    <AdminGuard>
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Announcements</h1>
          <p className="text-white/60 mt-2">Manage platform-wide announcements</p>
        </div>
        <AnnouncementManager />
      </div>
    </AdminGuard>
  )
}