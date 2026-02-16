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
import { ProgramSchema, type Program } from '@repo/shared/schemas'
import { useEffect } from 'react'

export function usePrograms(traineeId: string | undefined) {
  const queryClient = useQueryClient()
  const queryKey = ['programs', traineeId]

  useEffect(() => {
    if (!traineeId) return

    const q = query(collection(db, 'programs'), where('traineeId', '==', traineeId))

    const unsubscribe = onSnapshot(
      q,
      snapshot => {
        const validPrograms = snapshot.docs
          .map(doc => {
            const data = doc.data()
            try {
              return ProgramSchema.parse({
                ...data,
                id: doc.id,
                createdAt: data.createdAt?.toDate?.() || data.createdAt,
              })
            } catch (e) {
              console.error('Program validation failed:', e, data)
              return null
            }
          })
          .filter((p): p is Program => p !== null)

        queryClient.setQueryData(queryKey, validPrograms)
      },
      error => {
        console.error('Error in programs snapshot listener:', error)
      }
    )

    return () => unsubscribe()
  }, [traineeId, queryClient, queryKey])

  const { data: programs = [] } = useQuery<Program[]>({
    queryKey,
    enabled: !!traineeId,
  })

  const addProgram = useMutation({
    mutationFn: async (newProgram: Omit<Program, 'id' | 'createdAt'>) => {
      await addDoc(collection(db, 'programs'), {
        ...newProgram,
        createdAt: serverTimestamp(),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateProgram = useMutation({
    mutationFn: async ({ id, ...program }: Partial<Program> & { id: string }) => {
      const docRef = doc(db, 'programs', id)
      await updateDoc(docRef, program)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const updateProgramStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Program['status'] }) => {
      const docRef = doc(db, 'programs', id)
      await updateDoc(docRef, { status })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const deleteProgram = useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, 'programs', id))
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  return {
    programs,
    addProgram,
    updateProgram,
    updateProgramStatus,
    deleteProgram,
  }
}
