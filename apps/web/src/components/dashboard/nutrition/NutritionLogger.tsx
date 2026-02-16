import { useState } from 'react'
import { Trash2, Utensils, Apple, Zap, Beef, Wheat } from 'lucide-react'
import { Button } from '@repo/ui/Button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@repo/ui/Card'
import { useNutrition } from '../../../hooks/useNutrition'
import { type Meal } from '@repo/shared/schemas'
import { motion, AnimatePresence } from 'framer-motion'

export function NutritionLogger({ userId }: { userId: string }) {
  const { meals, addMeal, deleteMeal, isLoading } = useNutrition(userId)
  const [isLogging, setIsLogging] = useState(false)

  if (isLoading) return <div className="text-center p-8">Loading nutrition logs...</div>

  // Group meals by date
  const today = new Date().toDateString()
  const todaysMeals = meals.filter(
    m => new Date(m.timestamp as unknown as string).toDateString() === today
  )

  const dailyTotals = todaysMeals.reduce(
    (acc, m) => ({
      calories: acc.calories + (m.calories || 0),
      protein: acc.protein + (m.protein || 0),
      carbs: acc.carbs + (m.carbs || 0),
      fats: acc.fats + (m.fats || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  )

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold flex items-center gap-2">
          <Utensils className="w-5 h-5 text-primary" />
          Nutrition Log
        </h3>
        <Button
          onClick={() => setIsLogging(!isLogging)}
          variant={isLogging ? 'outline' : 'default'}
        >
          {isLogging ? 'Cancel' : 'Log Meal'}
        </Button>
      </div>

      {/* Daily Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MacroCard
          label="Calories"
          value={dailyTotals.calories}
          unit="kcal"
          icon={<Zap className="w-3 h-3 text-yellow-500" />}
        />
        <MacroCard
          label="Protein"
          value={dailyTotals.protein}
          unit="g"
          icon={<Beef className="w-3 h-3 text-red-500" />}
        />
        <MacroCard
          label="Carbs"
          value={dailyTotals.carbs}
          unit="g"
          icon={<Wheat className="w-3 h-3 text-orange-500" />}
        />
        <MacroCard
          label="Fats"
          value={dailyTotals.fats}
          unit="g"
          icon={<Apple className="w-3 h-3 text-green-500" />}
        />
      </div>

      <AnimatePresence>
        {isLogging && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <MealForm
              onClose={() => setIsLogging(false)}
              onSubmit={async meal => {
                await addMeal.mutateAsync(meal)
                setIsLogging(false)
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {todaysMeals.length === 0 && !isLogging && (
          <Card className="border-dashed py-8 text-center text-muted-foreground">
            No meals logged for today.
          </Card>
        )}
        {todaysMeals.map(meal => (
          <MealRow
            key={meal.id}
            meal={meal}
            onDelete={() => meal.id && deleteMeal.mutate(meal.id)}
          />
        ))}
      </div>
    </div>
  )
}

function MacroCard({
  label,
  value,
  unit,
  icon,
}: {
  label: string
  value: number
  unit: string
  icon: React.ReactNode
}) {
  return (
    <Card className="bg-muted/30 border-none shadow-none">
      <CardContent className="p-3 text-center">
        <div className="flex items-center justify-center gap-1 mb-1">
          {icon}
          <span className="text-[10px] uppercase font-bold text-muted-foreground">{label}</span>
        </div>
        <p className="text-sm font-bold">
          {value}
          {unit}
        </p>
      </CardContent>
    </Card>
  )
}

function MealForm({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (m: Omit<Meal, 'id' | 'timestamp' | 'userId'>) => Promise<void>
}) {
  const [type, setType] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Lunch')
  const [calories, setCalories] = useState(0)
  const [protein, setProtein] = useState(0)
  const [carbs, setCarbs] = useState(0)
  const [fats, setFats] = useState(0)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ type, calories, protein, carbs, fats })
  }

  return (
    <Card className="bg-card shadow-lg border-primary/20">
      <CardHeader>
        <CardTitle>Log Meal</CardTitle>
        <CardDescription>Track your macronutrients for this meal.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`py-2 text-xs font-semibold rounded-lg border transition-all ${
                  type === t
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-muted/50 border-transparent hover:border-primary/50'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">
                Calories
              </label>
              <input
                type="number"
                value={calories}
                onChange={e => setCalories(parseFloat(e.target.value) || 0)}
                className="w-full bg-muted border rounded p-2 text-center"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">
                Protein (g)
              </label>
              <input
                type="number"
                value={protein}
                onChange={e => setProtein(parseFloat(e.target.value) || 0)}
                className="w-full bg-muted border rounded p-2 text-center"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">
                Carbs (g)
              </label>
              <input
                type="number"
                value={carbs}
                onChange={e => setCarbs(parseFloat(e.target.value) || 0)}
                className="w-full bg-muted border rounded p-2 text-center"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-muted-foreground">
                Fats (g)
              </label>
              <input
                type="number"
                value={fats}
                onChange={e => setFats(parseFloat(e.target.value) || 0)}
                className="w-full bg-muted border rounded p-2 text-center"
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save Meal</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function MealRow({ meal, onDelete }: { meal: Meal; onDelete: () => void }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border bg-card/50 hover:bg-card transition-colors">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-md bg-muted">
          <Utensils className="w-4 h-4 text-muted-foreground" />
        </div>
        <div>
          <span className="font-semibold text-sm">{meal.type}</span>
          <div className="flex gap-3 text-[10px] text-muted-foreground mt-0.5">
            <span>P: {meal.protein}g</span>
            <span>C: {meal.carbs}g</span>
            <span>F: {meal.fats}g</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="font-bold text-sm">{meal.calories} kcal</span>
        <button onClick={onDelete} className="text-muted-foreground hover:text-red-500">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
