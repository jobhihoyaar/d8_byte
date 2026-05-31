"use client"

import MBTITestManager from '@/components/admin/features/MBTITestManager'
import AdminGuard from '@/components/admin/AdminGuard'

export default function MBTITestsPage() {
  return (
    <AdminGuard>
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">MBTI Tests</h1>
          <p className="text-white/60 mt-2">Manage MBTI personality tests and questions</p>
        </div>
        <MBTITestManager />
      </div>
    </AdminGuard>
  )
} 