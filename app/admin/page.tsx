import { Metadata } from 'next'
import AdminDashboard from '@/components/admin/AdminDashboard'

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Admin dashboard for managing users, announcements, and system features',
}

export default function AdminPage() {
  return <AdminDashboard />
}