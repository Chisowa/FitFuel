import { useState } from 'react'
import { Plus, Trash2, Dumbbell, History, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@repo/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@repo/ui/Card'
import { useWorkouts } from '../../../hooks/useWorkouts'
import { type Workout, type Exercise } from '@repo/shared/schemas'
import { motion, AnimatePresence } from 'framer-motion'

export function WorkoutLogger({ userId }: { userId: string }) {
  const { workouts, addWorkout, deleteWorkout, isLoading } = useWorkouts(userId)
  const [isLogging, setIsLogging] = useState(false)

  if (isLoading) return <div className="text-center p-8">Loading workouts...</div>

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Dumbbell className="w-5 h-5 text-primary" />
          Workout History
        </h3>
        <Button
          onClick={() => setIsLogging(!isLogging)}
          variant={isLogging ? 'outline' : 'default'}
        >
          {isLogging ? 'Cancel' : 'Log Workout'}
        </Button>
      </div>

      <AnimatePresence>
        {isLogging && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <WorkoutForm
              onClose={() => setIsLogging(false)}
              onSubmit={async workout => {
                await addWorkout.mutateAsync(workout)
                setIsLogging(false)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {workouts.length === 0 && !isLogging && (
          <Card className="border-dashed py-12 text-center text-muted-foreground">
            No workouts logged yet. Start your first session!
          </Card>
        )}
        {workouts.map(workout => (
          <WorkoutCard
            key={workout.id}
            workout={workout}
            onDelete={() => workout.id && deleteWorkout.mutate(workout.id)}
          />
        ))}
      </div>
    </div>
  )
}

function WorkoutForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (w: Omit<Workout, 'id' | 'timestamp' | 'userId'>) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [exercises, setExercises] = useState<Exercise[]>([
    { name: '', sets: 1, reps: 1, weight: 0 },
  ])

  const addExercise = () => {
    setExercises([...exercises, { name: '', sets: 1, reps: 1, weight: 0 }])
  }

  const removeExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index))
  }

  const updateExercise = (index: number, field: keyof Exercise, value: string | number) => {
    const newExercises = [...exercises]
    newExercises[index] = { ...newExercises[index], [field]: value }
    setExercises(newExercises)
  }

  const totalVolume = exercises.reduce((acc, ex) => acc + ex.sets * ex.reps * ex.weight, 0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: name || 'Untitled Workout',
      exercises,
      totalVolume,
    })
  }

  return (
    <Card className="bg-card shadow-lg border-primary/20">
      <CardHeader>
        <CardTitle>Log New Session</CardTitle>
        <CardDescription>Enter your exercises and performance.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            placeholder="Workout Name (e.g. Upper Body A)"
            value={name}
            onChange={e => setName(e.target.value)}
            className="w-full bg-muted/50 border border-input p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />

          <div className="space-y-4">
            {exercises.map((ex, index) => (
              <div
                key={index}
                className="p-4 rounded-xl border bg-muted/20 space-y-3 relative group"
              >
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Exercise Name"
                    value={ex.name}
                    onChange={e => updateExercise(index, 'name', e.target.value)}
                    className="flex-1 bg-transparent border-b border-muted-foreground/30 focus:border-primary px-1 py-1 outline-none"
                    required
                  />
                  {exercises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeExercise(index)}
                      className="text-muted-foreground hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-1 text-center">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">
                      Sets
                    </label>
                    <input
                      type="number"
                      value={ex.sets}
                      onChange={e => updateExercise(index, 'sets', parseInt(e.target.value) || 0)}
                      className="w-full bg-muted border rounded p-1 text-center font-mono"
                    />
                  </div>
                  <div className="space-y-1 text-center">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">
                      Reps
                    </label>
                    <input
                      type="number"
                      value={ex.reps}
                      onChange={e => updateExercise(index, 'reps', parseInt(e.target.value) || 0)}
                      className="w-full bg-muted border rounded p-1 text-center font-mono"
                    />
                  </div>
                  <div className="space-y-1 text-center">
                    <label className="text-[10px] uppercase font-bold text-muted-foreground">
                      Weight (kg)
                    </label>
                    <input
                      type="number"
                      value={ex.weight}
                      onChange={e =>
                        updateExercise(index, 'weight', parseFloat(e.target.value) || 0)
                      }
                      className="w-full bg-muted border rounded p-1 text-center font-mono"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full dashed border-2 border-dashed"
            onClick={addExercise}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Exercise
          </Button>

          <div className="pt-4 border-t flex justify-between items-center">
            <div className="text-sm font-medium">
              Total Volume:{' '}
              <span className="text-primary font-bold">{totalVolume.toLocaleString()} kg</span>
            </div>
            <div className="flex gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit">Save Workout</Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function WorkoutCard({ workout, onDelete }: { workout: Workout; onDelete: () => void }) {
  const [isOpen, setIsOpen] = useState(false)
  const date = workout.timestamp instanceof Date ? workout.timestamp : new Date(0)

  return (
    <Card className="hover:shadow-md transition-shadow">
      <div
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 p-2 rounded-lg">
            <History className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h4 className="font-bold">{workout.name}</h4>
            <p className="text-xs text-muted-foreground">
              {date.toLocaleDateString()} at{' '}
              {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Volume</p>
            <p className="font-bold">{workout.totalVolume.toLocaleString()} kg</p>
          </div>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          <button
            onClick={e => {
              e.stopPropagation()
              onDelete()
            }}
            className="text-muted-foreground hover:text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t bg-muted/10"
          >
            <div className="p-4 space-y-2">
              {workout.exercises.map((ex, i) => (
                <div
                  key={i}
                  className="flex justify-between text-sm py-1 border-b border-muted border-dashed last:border-0"
                >
                  <span className="font-medium">{ex.name}</span>
                  <span className="text-muted-foreground">
                    {ex.sets} × {ex.reps} @ {ex.weight} kg
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  )
}
