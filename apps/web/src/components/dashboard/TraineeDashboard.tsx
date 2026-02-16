import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useWorkouts } from '../../hooks/useWorkouts'
import { useNutrition } from '../../hooks/useNutrition'
import { useInvites } from '../../hooks/useInvites'
import { usePrograms } from '../../hooks/usePrograms'
import { useGoals } from '../../hooks/useGoals'
import { Button } from '@repo/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@repo/ui/Card'
import { motion } from 'framer-motion'
import { Trophy, Flame, UserPlus, Target, Dumbbell, Clock, Activity, Utensils } from 'lucide-react'
import { WorkoutLogger } from './workouts/WorkoutLogger'
import { NutritionLogger } from './nutrition/NutritionLogger'

export function TraineeDashboard() {
  const { profile, user, loading } = useAuth()
  const { workouts } = useWorkouts(user?.uid)
  const { meals } = useNutrition(user?.uid)
  const { programs } = usePrograms(user?.uid)
  const { goals } = useGoals(user?.uid)
  const { redeemInvite } = useInvites()

  const [inviteCode, setInviteCode] = useState('')
  const [redeeming, setRedeeming] = useState(false)
  const [redeemError, setRedeemError] = useState('')

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!user)
    return (
      <div className="p-8 text-center text-red-500 font-medium">
        Please log in to view your dashboard.
      </div>
    )

  // Calculate stats
  const totalVolume = workouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0)

  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

  const weeklyWorkouts = workouts.filter(w => {
    const d = w.timestamp instanceof Date ? w.timestamp : new Date(0)
    return d >= sevenDaysAgo
  })
  const weeklyVolume = weeklyWorkouts.reduce((acc, w) => acc + (w.totalVolume || 0), 0)

  const avgCalories =
    meals.length > 0
      ? Math.round(
          meals.reduce((acc, m) => acc + (m.calories || 0), 0) /
            (new Set(meals.map(m => new Date(m.timestamp as unknown as string).toDateString()))
              .size || 1)
        )
      : 0

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteCode || !user) return
    setRedeeming(true)
    setRedeemError('')
    try {
      await redeemInvite.mutateAsync({ code: inviteCode, traineeId: user.uid })
      setInviteCode('')
    } catch (err: unknown) {
      setRedeemError(err instanceof Error ? err.message : 'Failed to redeem invite')
    } finally {
      setRedeeming(false)
    }
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      {/* Welcome & Stats Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
            Welcome {profile?.name || 'Trainee'} 👋
          </h2>
          <p className="text-muted-foreground">
            {profile?.trainerId
              ? `Training with ${profile.trainerName}`
              : 'Scale your limits today.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full md:w-auto">
          <StatsHeaderCard
            label="Weekly Workouts"
            value={weeklyWorkouts.length.toString()}
            icon={<Activity className="text-green-500" />}
          />
          <StatsHeaderCard
            label="Weekly Volume"
            value={weeklyVolume.toLocaleString()}
            unit="kg"
            icon={<Flame className="text-orange-500" />}
          />
          <StatsHeaderCard
            label="Daily Cal Avg"
            value={avgCalories.toLocaleString()}
            icon={<Utensils className="text-purple-500" />}
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Logging & Info */}
        <div className="lg:col-span-8 space-y-8">
          {/* Active Program Header */}
          {programs.find(p => p.status === 'Active') && (
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="p-3 bg-primary rounded-xl">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <CardTitle>Current Program</CardTitle>
                  <CardDescription>
                    {programs.find(p => p.status === 'Active')?.name}
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  {programs
                    .find(p => p.status === 'Active')
                    ?.schedule.map(day => (
                      <span
                        key={day}
                        className="px-2 py-1 bg-white border rounded text-xs font-bold uppercase"
                      >
                        {day}
                      </span>
                    ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Trainer Connection Section */}
          {!profile?.trainerId && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="border-dashed border-2 bg-muted/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-primary" />
                    Connect with a Trainer
                  </CardTitle>
                  <CardDescription>
                    Enter your trainer's invite code to start receiving personalized plans and
                    feedback.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRedeem} className="flex gap-3">
                    <input
                      type="text"
                      placeholder="ENTER CODE"
                      value={inviteCode}
                      onChange={e => setInviteCode(e.target.value.toUpperCase())}
                      className="flex-1 bg-muted border border-input px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary uppercase tracking-widest font-mono"
                    />
                    <Button disabled={redeeming || !inviteCode}>
                      {redeeming ? 'Connecting...' : 'Connect'}
                    </Button>
                  </form>
                  {redeemError && (
                    <p className="mt-2 text-sm text-red-500 font-medium">{redeemError}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Core Logging Systems */}
          <div className="space-y-12">
            <WorkoutLogger userId={user.uid} />
            <NutritionLogger userId={user.uid} />
          </div>
        </div>

        {/* Right Column: Mini Stats/Metrics */}
        <div className="lg:col-span-4 space-y-6">
          {/* Active Goals */}
          <Card className="border-orange-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="w-5 h-5 text-orange-500" />
                Your Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {goals.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">
                  No goals set by your trainer.
                </p>
              ) : (
                goals.map(g => (
                  <div key={g.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold">{g.title}</span>
                      <span className="text-xs font-bold text-orange-600">
                        {Math.round((g.currentValue / g.targetValue) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-orange-500 h-full transition-all duration-1000"
                        style={{
                          width: `${Math.min(100, (g.currentValue / g.targetValue) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground">
                      <span>
                        {g.currentValue} / {g.targetValue} {g.unit}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {g.deadline instanceof Date ? g.deadline.toLocaleDateString() : 'No date'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Lifetime Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <span className="text-sm font-medium">Total Volume</span>
                </div>
                <span className="font-bold">{totalVolume.toLocaleString()} kg</span>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm font-medium">Total Sessions</span>
                </div>
                <span className="font-bold">{workouts.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function StatsHeaderCard({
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
    <Card className="bg-card shadow-sm border-muted transition-all hover:border-primary/20">
      <CardContent className="p-3 flex items-center gap-3">
        <div className="p-2 bg-muted rounded-lg">{icon}</div>
        <div>
          <p className="text-[9px] uppercase font-bold text-muted-foreground leading-none mb-1">
            {label}
          </p>
          <p className="text-lg font-bold leading-none">
            {value}
            {unit && (
              <span className="text-xs font-normal text-muted-foreground ml-0.5">{unit}</span>
            )}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
