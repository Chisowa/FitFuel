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
import { MealSchema, type Meal } from '@repo/shared/schemas'
import { useEffect } from 'react'

export function useNutrition(userId: string | undefined) {
  const queryClient = useQueryClient()
  const queryKey = ['nutrition', userId]

  useEffect(() => {
    if (!userId) return

    const q = query(
      collection(db, 'nutrition'),
      where('userId', '==', userId),
      orderBy('timestamp', 'desc')
    )

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const meals = snapshot.docs.map(docSnap => {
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
            timestamp = new Timestamp(data.timestamp.seconds, data.timestamp.nanoseconds).toDate()
          } else {
            timestamp = new Date()
          }

          return {
            ...data,
            id: docSnap.id,
            timestamp,
          }
        })

        // Validate data with schema
        const validMeals = meals
          .map(m => {
            const result = MealSchema.safeParse(m)
            if (!result.success) {
              console.error('Invalid meal data:', result.error, m)
              return null
            }
            return result.data
          })
          .filter((m): m is Meal => m !== null)

        queryClient.setQueryData(queryKey, validMeals)
      },
      error => {
        console.error('Error in nutrition snapshot listener:', error)
      }
    )

    return () => unsubscribe()
  }, [userId, queryClient, queryKey])

  const { data: meals = [], isLoading } = useQuery<Meal[]>({
    queryKey,
    enabled: !!userId,
    queryFn: () => queryClient.getQueryData<Meal[]>(queryKey) || [],
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
  })

  const addMeal = useMutation({
    mutationFn: async (meal: Omit<Meal, 'id' | 'timestamp' | 'userId'>) => {
      if (!userId) throw new Error('User not authenticated')

      const docRef = await addDoc(collection(db, 'nutrition'), {
        ...meal,
        userId,
        timestamp: serverTimestamp(),
      })
      return docRef.id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateMeal = useMutation({
    mutationFn: async ({ id, ...meal }: Partial<Meal> & { id: string }) => {
      const docRef = doc(db, 'nutrition', id)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await updateDoc(docRef as any, meal as any)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteMeal = useMutation({
    mutationFn: async (id: string) => {
      const docRef = doc(db, 'nutrition', id)
      await deleteDoc(docRef)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    meals,
    isLoading,
    addMeal,
    updateMeal,
    deleteMeal,
  }
}
