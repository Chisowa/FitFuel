import { useQuery } from '@tanstack/react-query'
import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useTrainees } from './useTrainees'

export function useTrainerAnalytics() {
  const { data: trainees = [] } = useTrainees()

  return useQuery({
    queryKey: ['trainer-analytics', trainees.map(t => t.uid)],
    enabled: trainees.length > 0,
    queryFn: async () => {
      try {
        const traineeIds = trainees.map(t => t.uid)
        if (traineeIds.length === 0)
          return {
            activeTrainees: 0,
            weeklyWorkouts: 0,
            avgWeeklyVolume: 0,
            totalWeeklyVolume: 0,
            dailyCalorieAvg: 0,
          }

        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        const workoutChunks: Promise<QuerySnapshot<DocumentData>>[] = []
        const mealChunks: Promise<QuerySnapshot<DocumentData>>[] = []

        for (let i = 0; i < traineeIds.length; i += 30) {
          const chunkIds = traineeIds.slice(i, i + 30)

          const wQ = query(
            collection(db, 'workouts'),
            where('userId', 'in', chunkIds),
            where('timestamp', '>=', sevenDaysAgo)
          )
          const mQ = query(
            collection(db, 'nutrition'),
            where('userId', 'in', chunkIds),
            where('timestamp', '>=', sevenDaysAgo)
          )

          workoutChunks.push(getDocs(wQ))
          mealChunks.push(getDocs(mQ))
        }

        const workoutSnapshots = await Promise.all(workoutChunks)
        const mealSnapshots = await Promise.all(mealChunks)

        const workouts = workoutSnapshots.flatMap(s => s.docs.map(d => d.data()))
        const meals = mealSnapshots.flatMap(s => s.docs.map(d => d.data()))

        const weeklyVolume = workouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0)
        const totalCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0)

        const dailyCalorieAvg =
          meals.length > 0
            ? Math.round(
                totalCalories /
                  (new Set(
                    meals.map(m => {
                      const date =
                        m.timestamp instanceof Timestamp
                          ? m.timestamp.toDate()
                          : new Date(m.timestamp)
                      return `${m.userId}-${date.toDateString()}`
                    })
                  ).size || 1)
              )
            : 0

        return {
          activeTrainees: trainees.length,
          weeklyWorkouts: workouts.length,
          avgWeeklyVolume: Math.round(weeklyVolume / (trainees.length || 1)),
          totalWeeklyVolume: weeklyVolume,
          dailyCalorieAvg,
        }
      } catch (error) {
        console.error('Error fetching trainer analytics:', error)
        throw error
      }
    },
  })
}
