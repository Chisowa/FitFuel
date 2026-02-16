import { z } from 'zod'

/**
 * EXERCISE SCHEMA
 * Represents a single exercise in a workout.
 */
export const ExerciseSchema = z.object({
  name: z.string().min(1, 'Exercise name is required'),
  sets: z.number().int().min(1, 'At least one set is required'),
  reps: z.number().int().min(1, 'At least one rep is required'),
  weight: z.number().min(0, 'Weight must be a positive number'),
})

/**
 * WORKOUT SCHEMA
 * Represents a completed workout with multiple exercises.
 */
export const WorkoutSchema = z.object({
  id: z.string().optional(),
  userId: z.string(),
  name: z.string().optional(),
  exercises: z.array(ExerciseSchema).min(1, 'At least one exercise is required'),
  totalVolume: z.number().min(0),
  timestamp: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
})

/**
 * MEAL SCHEMA
 * Represents a food log entry.
 */
export const MealSchema = z.object({
  id: z.string().optional(),
  userId: z.string(),
  type: z.enum(['Breakfast', 'Lunch', 'Dinner', 'Snack']),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fats: z.number().min(0),
  timestamp: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
})

/**
 * INVITE SCHEMA
 * Represents a trainer's invite code for trainee connection.
 */
export const InviteSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(5),
  trainerId: z.string(),
  trainerName: z.string(),
  expiresAt: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
  status: z.enum(['Active', 'Expired', 'Used']),
})

/**
 * DASHBOARD CLIENT ROW SCHEMA
 * Represents a trainee in the Trainer's list.
 */
export const DashboardClientSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  name: z.string().optional(),
  role: z.literal('TRAINEE'),
  lastWorkout: z
    .date()
    .or(z.object({ seconds: z.number(), nanoseconds: z.number() }))
    .optional(),
  weeklyVolume: z.number().default(0),
  calorieAvg: z.number().default(0),
})

/**
 * PROGRAM SCHEMA
 * Represents a workout program assigned by a trainer.
 */
export const ProgramSchema = z.object({
  id: z.string().optional(),
  traineeId: z.string(),
  trainerId: z.string(),
  name: z.string().min(1, 'Program name is required'),
  description: z.string().optional(),
  exercises: z.array(ExerciseSchema),
  schedule: z.array(z.string()), // Days of the week or specific dates
  createdAt: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
  status: z.enum(['Active', 'Completed', 'Archived']),
})

/**
 * GOAL SCHEMA
 * Represents a specific target for a trainee.
 */
export const GoalSchema = z.object({
  id: z.string().optional(),
  traineeId: z.string(),
  trainerId: z.string(),
  title: z.string().min(1, 'Goal title is required'),
  description: z.string().optional(),
  targetValue: z.number(),
  currentValue: z.number().default(0),
  unit: z.string(),
  deadline: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
  category: z.enum(['Weight', 'Volume', 'Consistency', 'Nutrition']),
  createdAt: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
  status: z.enum(['In Progress', 'Achieved', 'Failed']),
})

// Type inference
export type Exercise = z.infer<typeof ExerciseSchema>
export type Workout = z.infer<typeof WorkoutSchema>
export type Meal = z.infer<typeof MealSchema>
export type Invite = z.infer<typeof InviteSchema>
export type DashboardClient = z.infer<typeof DashboardClientSchema>
export type Program = z.infer<typeof ProgramSchema>
export type Goal = z.infer<typeof GoalSchema>

/**
 * DAILY LOG SCHEMA (HealthKit)
 */
export const DailyLogSchema = z.object({
  userId: z.string(),
  activeEnergy: z.number().min(0),
  steps: z.number().int().min(0),
  heartRate: z.number().int().min(0),
  timestamp: z.date().or(z.object({ seconds: z.number(), nanoseconds: z.number() })),
})

export type DailyLog = z.infer<typeof DailyLogSchema>
