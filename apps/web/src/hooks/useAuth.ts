import { useEffect, useState } from 'react'
import { User, onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot } from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

export interface UserProfile {
  uid: string
  email: string
  role: 'TRAINER' | 'TRAINEE'
  name?: string
  trainerId?: string
  trainerName?: string
  createdAt?: unknown
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined

    const unsubscribeAuth = onAuthStateChanged(auth, u => {
      setUser(u)

      if (u) {
        // Subscribe to profile changes
        unsubscribeProfile = onSnapshot(doc(db, 'users', u.uid), docSnap => {
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile)
          }
          setLoading(false)
        })
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => {
      unsubscribeAuth()
      if (unsubscribeProfile) unsubscribeProfile()
    }
  }, [])

  return { user, profile, loading }
}
