import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { DashboardClientSchema, type DashboardClient } from '@repo/shared/schemas'
import { useAuth } from './useAuth'

export function useTrainees() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const queryKey = ['trainees', user?.uid]

  useEffect(() => {
    if (!user) return

    // Query: users where trainerId == currentUserId AND role == 'TRAINEE'
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'TRAINEE'),
      where('trainerId', '==', user.uid)
    )

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const data = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }))

        const validTrainees = data
          .map(d => {
            const result = DashboardClientSchema.safeParse(d)
            if (!result.success) console.warn('Invalid trainee data:', result.error)
            return result.success ? result.data : null
          })
          .filter((d): d is DashboardClient => d !== null)

        // Update TanStack Query cache
        queryClient.setQueryData(queryKey, validTrainees)
      },
      error => {
        console.error('Error in trainees snapshot listener:', error)
      }
    )

    return () => unsubscribe()
  }, [user, queryClient, queryKey]) // Re-run if user changes

  return useQuery({
    queryKey,
    queryFn: () => Promise.resolve([] as DashboardClient[]), // Initial/Fallback
    enabled: !!user,
    staleTime: Infinity, // Data comes from subscription
    gcTime: 1000 * 60 * 60, // Keep in cache
  })
}
