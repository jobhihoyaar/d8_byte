'use client'

// TEMPORARY: Development bypass component - remove in production
export default function DevAdminGuard({ children }: { children: React.ReactNode }) {
  console.log('Using development admin guard - REMOVE IN PRODUCTION')
  return <>{children}</>
} 