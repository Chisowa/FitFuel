import { useNavigate } from 'react-router-dom'
import { Button } from '@repo/ui/Button'
import { Card, CardContent } from '@repo/ui/Card'
import { motion } from 'framer-motion'

export function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-primary/10 to-background dark:from-primary/5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
            Fuel Your Fitness Journey
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Connect with expert trainers, track your workouts, and visualize your progress like
            never before.
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate('/auth?mode=signup')}
              className="text-lg px-8"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/auth?mode=signin')}
              className="text-lg px-8"
            >
              Sign In
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-8 bg-card/50">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <FeatureCard
            title="Expert Coaching"
            description="Work directly with certified trainers who build personalized plans just for you."
            icon="🏋️‍♂️"
          />
          <FeatureCard
            title="Smart Tracking"
            description="Log workouts and meals effortlessly. Syncs with HealthKit and more."
            icon="📊"
          />
          <FeatureCard
            title="Real-time Analytics"
            description="Visualize your gains with dynamic charts and insights."
            icon="📈"
          />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-muted-foreground border-t">
        <p>&copy; {new Date().getFullYear()} FitFuel. All rights reserved.</p>
      </footer>
    </div>
  )
}

function FeatureCard({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon: string
}) {
  return (
    <motion.div whileHover={{ y: -5 }} transition={{ type: 'spring', stiffness: 300 }}>
      <Card className="h-full border-none shadow-lg bg-card hover:bg-card/80 transition-colors">
        <CardContent className="pt-6 text-center">
          <div className="text-4xl mb-4">{icon}</div>
          <h3 className="text-xl font-semibold mb-2">{title}</h3>
          <p className="text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </motion.div>
  )
}
