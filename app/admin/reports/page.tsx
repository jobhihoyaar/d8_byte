"use client"

import ReportsManager from '@/components/admin/features/ReportsManager'
import AdminGuard from '@/components/admin/AdminGuard'

export default function ReportsPage() {
  return (
    <AdminGuard>
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Reports</h1>
          <p className="text-white/60 mt-2">Manage user reports and complaints</p>
        </div>
        <ReportsManager />
      </div>
    </AdminGuard>
  )
} 