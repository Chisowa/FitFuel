import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { WorkoutSchema, type Workout } from '@repo/shared/schemas'
import { useEffect } from 'react'

export function useWorkouts(userId: string | undefined) {
  const queryClient = useQueryClient()
  const queryKey = ['workouts', userId]

  useEffect(() => {
    if (!userId) return

    const q = query(
      collection(db, 'workouts'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const workouts = snapshot.docs.map(docSnap => {
          const data = docSnap.data()
          // Robust timestamp normalization
          let timestamp: Date
          if (data.timestamp instanceof Timestamp) {
            timestamp = data.timestamp.toDate()
          } else if (
            data.timestamp &&
            typeof data.timestamp === 'object' &&
            'seconds' in data.timestamp
          ) {
            // Handle plain object timestamps if they arrive that way
            timestamp = new Timestamp(data.timestamp.seconds, data.timestamp.nanoseconds).toDate()
          } else {
            timestamp = new Date() // Fallback for local optimistic updates
          }

          return {
            ...data,
            id: docSnap.id,
            timestamp,
          }
        })

        // Validate data with schema
        const validWorkouts = workouts
          .map(w => {
            const result = WorkoutSchema.safeParse(w)
            if (!result.success) {
              console.error('Invalid workout data:', result.error, w)
              return null
            }
            return result.data
          })
          .filter((w): w is Workout => w !== null)

        queryClient.setQueryData(queryKey, validWorkouts)
      },
      error => {
        console.error('Error in workouts snapshot listener:', error)
      }
    )

    return () => unsubscribe()
  }, [userId, queryClient, queryKey])

  const { data: workouts = [], isLoading } = useQuery<Workout[]>({
    queryKey,
    enabled: !!userId,
    queryFn: () => queryClient.getQueryData<Workout[]>(queryKey) || [],
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
  })

  const addWorkout = useMutation({
    mutationFn: async (workout: Omit<Workout, 'id' | 'timestamp' | 'userId'>) => {
      if (!userId) throw new Error('User not authenticated')

      const docRef = await addDoc(collection(db, 'workouts'), {
        ...workout,
        userId,
        timestamp: serverTimestamp(),
      })
      return docRef.id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateWorkout = useMutation({
    mutationFn: async ({ id, ...workout }: Partial<Workout> & { id: string }) => {
      const docRef = doc(db, 'workouts', id)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await updateDoc(docRef as any, workout as any)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteWorkout = useMutation({
    mutationFn: async (id: string) => {
      const docRef = doc(db, 'workouts', id)
      await deleteDoc(docRef)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    workouts,
    isLoading,
    addWorkout,
    updateWorkout,
    deleteWorkout,
  }
}
