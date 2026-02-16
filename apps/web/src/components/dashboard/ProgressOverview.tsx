import { useState } from 'react'
import { useWorkouts } from '../../hooks/useWorkouts'
import { useNutrition } from '../../hooks/useNutrition'
import { usePrograms } from '../../hooks/usePrograms'
import { useGoals } from '../../hooks/useGoals'
import { useAuth } from '../../hooks/useAuth'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@repo/ui/Card'
import { Button } from '@repo/ui/Button'
import {
  History,
  Flame,
  Utensils,
  Activity,
  Calendar,
  Target,
  Plus,
  Clock,
  Dumbbell,
  Pencil,
  Trash2,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Program, Goal } from '@repo/shared/schemas'

interface ProgressOverviewProps {
  traineeId: string
}

export function ProgressOverview({ traineeId }: ProgressOverviewProps) {
  const { user: trainer } = useAuth()
  const { workouts, isLoading: workoutsLoading } = useWorkouts(traineeId)
  const { meals, isLoading: mealsLoading } = useNutrition(traineeId)
  const { programs, addProgram, updateProgram, deleteProgram } = usePrograms(traineeId)
  const { goals, addGoal, updateGoal, deleteGoal } = useGoals(traineeId)

  const [showProgramForm, setShowProgramForm] = useState(false)
  const [showGoalForm, setShowGoalForm] = useState(false)
  const [editingProgram, setEditingProgram] = useState<Program | null>(null)
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null)

  if (workoutsLoading || mealsLoading)
    return (
      <div className="p-8 text-center text-muted-foreground animate-pulse">
        Loading performance data...
      </div>
    )

  // Calculate stats
  const totalVolume = workouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0)

  // Weekly metrics (last 7 days)
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const weeklyWorkouts = workouts.filter(w => {
    const d = w.timestamp instanceof Date ? w.timestamp : new Date(0)
    return d >= sevenDaysAgo
  })

  const weeklyVolume = weeklyWorkouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0)

  const dailyCalories =
    meals.length > 0
      ? Math.round(
          meals.reduce((acc, m) => acc + (m.calories || 0), 0) /
            (new Set(
              meals.map(m => (m.timestamp instanceof Date ? m.timestamp.toDateString() : ''))
            ).size || 1)
        )
      : 0

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Trainee Stats Header */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Total Workouts"
          value={workouts.length.toString()}
          icon={<Activity className="text-blue-500" />}
        />
        <StatCard
          label="Weekly Volume"
          value={weeklyVolume.toLocaleString()}
          unit="kg"
          icon={<Flame className="text-orange-500" />}
        />
        <StatCard
          label="Total Volume"
          value={totalVolume.toLocaleString()}
          unit="kg"
          icon={<History className="text-purple-500" />}
        />
        <StatCard
          label="Avg Calories"
          value={dailyCalories.toLocaleString()}
          unit="kcal"
          icon={<Utensils className="text-green-500" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Programs Section */}
        <Card className="border-primary/10 bg-primary/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-primary" />
                Active Programs
              </CardTitle>
              <CardDescription>Tailored workout plans</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setShowProgramForm(true)}>
              <Plus className="w-4 h-4 mr-1" /> Assign
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {programs.filter(p => p.status === 'Active').length === 0 ? (
              <p className="text-sm text-muted-foreground italic py-4">
                No active programs assigned.
              </p>
            ) : (
              programs
                .filter(p => p.status === 'Active')
                .map(p => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-card border shadow-sm space-y-2 group relative"
                  >
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-sm">{p.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase mr-1">
                          Active
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setEditingProgram(p)}
                            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-primary"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteProgram.mutate(p.id!)}
                            className="p-1 hover:bg-red-50 rounded text-muted-foreground hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                    <div className="flex gap-2 flex-wrap">
                      {p.schedule.map(day => (
                        <span
                          key={day}
                          className="text-[9px] bg-muted px-1.5 py-0.5 rounded border"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
            )}
          </CardContent>
        </Card>

        {/* Goals Section */}
        <Card className="border-orange-500/10 bg-orange-500/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Current Goals
              </CardTitle>
              <CardDescription>Performance & consistency targets</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={() => setShowGoalForm(true)}>
              <Plus className="w-4 h-4 mr-1" /> Set Goal
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {goals.filter(g => g.status === 'In Progress').length === 0 ? (
              <p className="text-sm text-muted-foreground italic py-4">No active goals set.</p>
            ) : (
              goals
                .filter(g => g.status === 'In Progress')
                .map(g => (
                  <div
                    key={g.id}
                    className="p-4 rounded-xl bg-card border shadow-sm space-y-3 group relative"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-sm">{g.title}</h4>
                        <p className="text-[10px] text-muted-foreground">{g.category}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setEditingGoal(g)}
                            className="p-1 hover:bg-muted rounded text-muted-foreground hover:text-orange-500"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteGoal.mutate(g.id!)}
                            className="p-1 hover:bg-red-50 rounded text-muted-foreground hover:text-red-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-bold text-orange-600">
                          {g.targetValue > 0
                            ? Math.round((g.currentValue / g.targetValue) * 100)
                            : 0}
                          %
                        </p>
                      </div>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-orange-500 h-full transition-all duration-1000"
                        style={{
                          width: `${g.targetValue > 0 ? Math.min(100, (g.currentValue / g.targetValue) * 100) : 0}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-muted-foreground">
                      <span>
                        {g.currentValue} / {g.targetValue} {g.unit}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {g.deadline instanceof Date
                          ? g.deadline.toLocaleDateString()
                          : 'No deadline'}
                      </span>
                    </div>
                  </div>
                ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Recent Workouts */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Recent Workouts</CardTitle>
              <CardDescription>Read-only monitoring</CardDescription>
            </div>
            <Calendar className="w-5 h-5 text-muted-foreground/40" />
          </CardHeader>
          <CardContent className="space-y-4">
            {workouts.slice(0, 5).length === 0 ? (
              <p className="text-sm text-muted-foreground italic py-4">No workout history found.</p>
            ) : (
              workouts.slice(0, 5).map((w, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center p-3 rounded-lg bg-muted/30"
                >
                  <div>
                    <p className="text-sm font-bold">{w.name}</p>
                    <p className="text-[10px] text-muted-foreground uppercase font-medium">
                      {w.timestamp instanceof Date
                        ? w.timestamp.toLocaleDateString()
                        : 'Unknown Date'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-primary">
                      {w.totalVolume.toLocaleString()} kg
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {w.exercises.length} exercises
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Nutrition */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg">Nutrition Logs</CardTitle>
              <CardDescription>Macro trend monitoring</CardDescription>
            </div>
            <Utensils className="w-5 h-5 text-muted-foreground/40" />
          </CardHeader>
          <CardContent className="space-y-3">
            {meals.slice(0, 6).length === 0 ? (
              <p className="text-sm text-muted-foreground italic py-4">No nutrition logs found.</p>
            ) : (
              meals.slice(0, 6).map((m, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-semibold">{m.type}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {m.timestamp instanceof Date
                          ? m.timestamp.toLocaleDateString()
                          : 'Unknown Date'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{m.calories} kcal</p>
                    <div className="flex gap-2 text-[9px] text-muted-foreground">
                      <span>P: {m.protein}g</span>
                      <span>C: {m.carbs}g</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Forms Modals */}
      <AnimatePresence>
        {(showProgramForm || editingProgram) && (
          <ProgramForm
            trainerId={trainer?.uid || ''}
            traineeId={traineeId}
            initialData={editingProgram || undefined}
            onClose={() => {
              setShowProgramForm(false)
              setEditingProgram(null)
            }}
            onSubmit={async p => {
              if (editingProgram) {
                await updateProgram.mutateAsync({ id: editingProgram.id!, ...p })
              } else {
                await addProgram.mutateAsync(p)
              }
              setShowProgramForm(false)
              setEditingProgram(null)
            }}
          />
        )}
        {(showGoalForm || editingGoal) && (
          <GoalForm
            trainerId={trainer?.uid || ''}
            traineeId={traineeId}
            initialData={editingGoal || undefined}
            onClose={() => {
              setShowGoalForm(false)
              setEditingGoal(null)
            }}
            onSubmit={async g => {
              if (editingGoal) {
                await updateGoal.mutateAsync({ id: editingGoal.id!, ...g })
              } else {
                await addGoal.mutateAsync(g)
              }
              setShowGoalForm(false)
              setEditingGoal(null)
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function ProgramForm({
  trainerId,
  traineeId,
  initialData,
  onClose,
  onSubmit,
}: {
  trainerId: string
  traineeId: string
  initialData?: Program
  onClose: () => void
  onSubmit: (p: Omit<Program, 'id' | 'createdAt'>) => Promise<void>
}) {
  const [name, setName] = useState(initialData?.name || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [days, setDays] = useState<string[]>(initialData?.schedule || [])

  const toggleDay = (day: string) => {
    setDays(prev => (prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]))
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader>
            <CardTitle>Assign Program</CardTitle>
            <CardDescription>Create a weekly workout schedule.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              placeholder="Program Name"
              className="w-full p-2 border rounded"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <textarea
              placeholder="Description/Focus"
              className="w-full p-2 border rounded h-20"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors ${
                    days.includes(day) ? 'bg-primary text-white border-primary' : 'bg-muted'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={() =>
                  onSubmit({
                    trainerId,
                    traineeId,
                    name,
                    description,
                    schedule: days,
                    exercises: initialData?.exercises || [],
                    status: initialData?.status || 'Active',
                  })
                }
                disabled={!name || days.length === 0}
              >
                {initialData ? 'Update Program' : 'Assign Program'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

function GoalForm({
  trainerId,
  traineeId,
  initialData,
  onClose,
  onSubmit,
}: {
  trainerId: string
  traineeId: string
  initialData?: Goal
  onClose: () => void
  onSubmit: (g: Omit<Goal, 'id' | 'createdAt'>) => Promise<void>
}) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [category, setCategory] = useState<Goal['category']>(initialData?.category || 'Volume')
  const [target, setTarget] = useState(initialData?.targetValue || 0)
  const [unit, setUnit] = useState(initialData?.unit || 'kg')

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md"
      >
        <Card>
          <CardHeader>
            <CardTitle>Set Trainee Goal</CardTitle>
            <CardDescription>Define a target to aim for.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <input
              placeholder="Goal Title"
              className="w-full p-2 border rounded"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <select
              className="w-full p-2 border rounded"
              value={category}
              onChange={e => setCategory(e.target.value as Goal['category'])}
            >
              <option value="Volume">Volume</option>
              <option value="Weight">Weight</option>
              <option value="Consistency">Consistency</option>
              <option value="Nutrition">Nutrition</option>
            </select>
            <div className="flex gap-3">
              <input
                type="number"
                placeholder="Target"
                className="flex-1 p-2 border rounded"
                onChange={e => setTarget(Number(e.target.value))}
              />
              <input
                placeholder="Unit (e.g. kg, days)"
                className="w-24 p-2 border rounded"
                value={unit}
                onChange={e => setUnit(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="ghost" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={() =>
                  onSubmit({
                    trainerId,
                    traineeId,
                    title,
                    description: initialData?.description || '',
                    category,
                    targetValue: target,
                    currentValue: initialData?.currentValue || 0,
                    unit,
                    status: initialData?.status || 'In Progress',
                    deadline:
                      initialData?.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default 30 days
                  })
                }
                disabled={!title || target <= 0}
              >
                {initialData ? 'Update Goal' : 'Set Goal'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}

function StatCard({
  label,
  value,
  unit,
  icon,
}: {
  label: string
  value: string
  unit?: string
  icon: React.ReactNode
}) {
  return (
    <Card className="bg-card/50 border-none shadow-none">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          {icon}
          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
            {label}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <p className="text-xl font-black">{value}</p>
          {unit && <span className="text-xs font-medium text-muted-foreground">{unit}</span>}
        </div>
      </CardContent>
    </Card>
  )
}
