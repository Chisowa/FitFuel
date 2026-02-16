import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  query,
  where,
  getDocs,
  serverTimestamp,
  Timestamp,
  limit,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { type Invite } from '@repo/shared/schemas'

export function useInvites(trainerId?: string) {
  const queryClient = useQueryClient()
  const queryKey = ['invites', trainerId]

  const { data: invites = [], isLoading } = useQuery<Invite[]>({
    queryKey,
    enabled: !!trainerId,
    queryFn: async () => {
      const q = query(collection(db, 'invites'), where('trainerId', '==', trainerId))
      const snapshot = await getDocs(q)
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        expiresAt:
          doc.data().expiresAt instanceof Timestamp
            ? doc.data().expiresAt.toDate()
            : doc.data().expiresAt,
      })) as Invite[]
    },
  })

  const generateInvite = useMutation({
    mutationFn: async ({ trainerName }: { trainerName: string }) => {
      if (!trainerId) throw new Error('Trainer ID required')

      const code = Math.random().toString(36).substring(2, 8).toUpperCase()
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + 7) // 7 days expiration

      const docRef = await addDoc(collection(db, 'invites'), {
        code,
        trainerId,
        trainerName,
        expiresAt,
        status: 'Active',
        createdAt: serverTimestamp(),
      })
      return docRef.id
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const revokeInvite = useMutation({
    mutationFn: async (inviteId: string) => {
      const docRef = doc(db, 'invites', inviteId)
      await updateDoc(docRef, { status: 'Expired' })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })

  const redeemInvite = useMutation({
    mutationFn: async ({ code, traineeId }: { code: string; traineeId: string }) => {
      const q = query(
        collection(db, 'invites'),
        where('code', '==', code.toUpperCase()),
        where('status', '==', 'Active'),
        limit(1)
      )

      const snapshot = await getDocs(q)
      if (snapshot.empty) throw new Error('Invalid or expired invite code')

      const inviteDoc = snapshot.docs[0]
      const inviteData = inviteDoc.data() as Invite

      if (inviteData.expiresAt instanceof Timestamp && inviteData.expiresAt.toDate() < new Date()) {
        await updateDoc(inviteDoc.ref, { status: 'Expired' })
        throw new Error('Invite code has expired')
      }

      // Update trainee profile and invite status atomically
      const batch = writeBatch(db)
      batch.update(doc(db, 'users', traineeId), {
        trainerId: inviteData.trainerId,
        trainerName: inviteData.trainerName,
      })
      batch.update(inviteDoc.ref, { status: 'Used' })

      await batch.commit()
      return inviteData
    },
  })

  return {
    invites,
    isLoading,
    generateInvite,
    revokeInvite,
    redeemInvite,
  }
}
