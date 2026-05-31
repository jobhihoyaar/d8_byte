'use server'

import { firestore } from '@/lib/firebaseConfig'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { userId, email } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const userRef = doc(firestore, 'users', userId)
    const userDoc = await getDoc(userRef)

    if (!userDoc.exists()) {
      // Create user if they don't exist
      await setDoc(userRef, {
        uid: userId,
        email: email,
        name: email.split('@')[0], // Use email prefix as name
        isAdmin: true,
        createdAt: Date.now(),
        lastActive: Date.now(),
        isBanned: false,
        photos: [],
        bio: '',
        location: '',
        interests: []
      })
    } else {
      // Update existing user to be admin
      await updateDoc(userRef, {
        isAdmin: true,
        lastActive: Date.now()
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error setting up admin:', error)
    return NextResponse.json({ error: 'Failed to set up admin' }, { status: 500 })
  }
} 