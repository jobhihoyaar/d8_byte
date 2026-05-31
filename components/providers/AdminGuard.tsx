"use client"

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  // Completely bypass all checks and directly render children
  return <>{children}</>
} 