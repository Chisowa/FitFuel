import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import { TrainerDashboard } from './components/dashboard/TrainerDashboard'
import { TraineeDashboard } from './components/dashboard/TraineeDashboard'
import { LandingPage } from './components/LandingPage'
import { AuthPage } from './components/AuthPage'
import { Button } from '@repo/ui/Button'
import { auth } from './lib/firebase'
import './style.css'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth?mode=signin" replace />
  }

  return <>{children}</>
}

function DashboardLayout() {
  const { profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  const isTrainer = profile?.role === 'TRAINER'

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b p-4 flex justify-between items-center bg-card">
        <div className="flex flex-col">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
            FitFuel {isTrainer ? 'Trainer' : 'Trainee'}
          </h1>
          {profile?.name && (
            <span className="text-xs text-muted-foreground font-medium">
              Logged in as {profile.name}
            </span>
          )}
        </div>
        <Button variant="ghost" onClick={() => auth.signOut()}>
          Sign Out
        </Button>
      </header>
      <main>{isTrainer ? <TrainerDashboard /> : <TraineeDashboard />}</main>
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        />
        {/* Redirect unknown routes to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
