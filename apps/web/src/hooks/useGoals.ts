import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { GoalSchema, type Goal } from '@repo/shared/schemas'
import { useEffect } from 'react'

export function useGoals(traineeId: string | undefined) {
  const queryClient = useQueryClient()
  const queryKey = ['goals', traineeId]

  useEffect(() => {
    if (!traineeId) return

    const q = query(collection(db, 'goals'), where('traineeId', '==', traineeId))

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const validGoals = snapshot.docs
          .map(doc => {
            const data = doc.data()
            try {
              return GoalSchema.parse({
                ...data,
                id: doc.id,
                deadline: data.deadline?.toDate?.() || data.deadline,
                createdAt: data.createdAt?.toDate?.() || data.createdAt,
              })
            } catch (e) {
              console.error('Goal validation failed:', e, data)
              return null
            }
          })
          .filter((g): g is Goal => g !== null)

        queryClient.setQueryData(queryKey, validGoals)
      },
      error => {
        console.error('Error in goals snapshot listener:', error)
      }
    )

    return () => unsubscribe()
  }, [traineeId, queryClient, queryKey])

  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey,
    enabled: !!traineeId,
  })

  const addGoal = useMutation({
    mutationFn: async (newGoal: Omit<Goal, 'id' | 'createdAt'>) => {
      await addDoc(collection(db, 'goals'), {
        ...newGoal,
        createdAt: serverTimestamp(),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateGoal = useMutation({
    mutationFn: async ({ id, ...goal }: Partial<Goal> & { id: string }) => {
      const docRef = doc(db, 'goals', id)
      await updateDoc(docRef, goal)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateGoalProgress = useMutation({
    mutationFn: async ({
      id,
      currentValue,
      status,
    }: {
      id: string
      currentValue: number
      status: Goal['status']
    }) => {
      const docRef = doc(db, 'goals', id)
      await updateDoc(docRef, { currentValue, status })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteGoal = useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, 'goals', id))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    goals,
    addGoal,
    updateGoal,
    updateGoalProgress,
    deleteGoal,
  }
}
