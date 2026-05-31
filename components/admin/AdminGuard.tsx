'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { auth, firestore } from '@/lib/firebaseConfig'
import { doc, getDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'
import { toast } from '@/components/ui/use-toast'

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  // Temporarily bypass admin check
  return <>{children}</>
} 