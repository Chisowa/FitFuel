import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@repo/ui/Card'
import { TraineeList } from './TraineeList'
import { useAuth } from '../../hooks/useAuth'
import { InviteManager } from './trainer/InviteManager'
import { useTrainerAnalytics } from '../../hooks/useTrainerAnalytics'
import { Users, Activity, Flame, Utensils, Search } from 'lucide-react'
import { ProgressOverview } from './ProgressOverview'

export function TrainerDashboard() {
  const { user, profile, loading } = useAuth()
  const { data: analytics } = useTrainerAnalytics()
  const [selectedTraineeId, setSelectedTraineeId] = useState<string | null>(null)

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>
  if (!user) return <div className="p-8 text-center text-red-500 font-medium">Please log in.</div>

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-20">
      {/* Welcome & Overview Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">
            Welcome {profile?.name || 'Trainer'} 👋
          </h2>
          <p className="text-muted-foreground text-sm font-medium">
            Monitoring active performance across your roster.
          </p>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Active Trainees"
          value={analytics?.activeTrainees.toString() || '0'}
          icon={<Users className="w-4 h-4 text-blue-500" />}
        />
        <MetricCard
          label="Weekly Workouts"
          value={analytics?.weeklyWorkouts.toString() || '0'}
          icon={<Activity className="text-green-500" />}
        />
        <MetricCard
          label="Avg Weekly Volume"
          value={(analytics?.avgWeeklyVolume || 0).toLocaleString()}
          unit="kg"
          icon={<Flame className="text-orange-500" />}
        />
        <MetricCard
          label="Daily Cal Avg"
          value={(analytics?.dailyCalorieAvg || 0).toLocaleString()}
          icon={<Utensils className="text-purple-500" />}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Trainee Management & Codes */}
        <div className="lg:col-span-4 space-y-8">
          <Card className="shadow-sm border-primary/5">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg">Trainee List</CardTitle>
                <CardDescription>Select to view deep metrics.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search trainees..."
                  className="w-full bg-muted/50 border rounded-lg pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <TraineeList selectedId={selectedTraineeId} onSelect={setSelectedTraineeId} />
            </CardContent>
          </Card>

          <InviteManager trainerId={user.uid} trainerName={profile?.name || 'Trainer'} />
        </div>

        {/* Right Column: Trainee Monitoring Panel */}
        <div className="lg:col-span-8">
          {selectedTraineeId ? (
            <div className="space-y-6">
              <ProgressOverview traineeId={selectedTraineeId} />
            </div>
          ) : (
            <Card className="h-full flex flex-col items-center justify-center p-12 border-dashed border-2 bg-muted/10 opacity-60">
              <Users className="w-16 h-16 text-muted-foreground/20 mb-4" />
              <p className="text-muted-foreground font-medium">Select a trainee from the list </p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                to begin performance monitoring.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

function MetricCard({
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
      <CardContent className="p-4 flex items-center gap-4">
        <div className="p-3 bg-muted rounded-xl">{icon}</div>
        <div>
          <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
            {label}
          </p>
          <p className="text-xl font-bold">
            {value}
            {unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
