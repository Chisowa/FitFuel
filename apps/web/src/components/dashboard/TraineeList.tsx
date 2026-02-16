import { useTrainees } from '../../hooks/useTrainees'
import { Button } from '@repo/ui/Button'

interface TraineeListProps {
  selectedId: string | null
  onSelect: (id: string) => void
}

export function TraineeList({ selectedId, onSelect }: TraineeListProps) {
  const { data: trainees, isLoading, error } = useTrainees()

  if (isLoading) return <div className="text-sm text-muted-foreground">Loading trainees...</div>
  if (error) return <div className="text-sm text-red-500">Error loading trainees.</div>
  if (!trainees || trainees.length === 0)
    return <div className="text-sm text-muted-foreground">No trainees found.</div>

  return (
    <div className="space-y-2">
      {trainees.map(trainee => (
        <Button
          key={trainee.uid}
          variant={selectedId === trainee.uid ? 'default' : 'outline'}
          className="w-full justify-start h-auto py-3 px-4"
          onClick={() => onSelect(trainee.uid)}
        >
          <div className="flex flex-col items-start gap-1">
            <span className="font-semibold">{trainee.name || trainee.email}</span>
            <span className="text-xs opacity-70">
              {trainee.weeklyVolume ? `Weekly Vol: ${trainee.weeklyVolume}kg` : 'No logs this week'}
            </span>
          </div>
        </Button>
      ))}
    </div>
  )
}
