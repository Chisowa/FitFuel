import { Plus, Trash2, Key, Copy, Check, Clock } from 'lucide-react'
import { Button } from '@repo/ui/Button'
import { Card } from '@repo/ui/Card'
import { useInvites } from '../../../hooks/useInvites'
import { useState } from 'react'

export function InviteManager({
  trainerId,
  trainerName,
}: {
  trainerId: string
  trainerName: string
}) {
  const { invites, generateInvite, revokeInvite, isLoading } = useInvites(trainerId)
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const activeInvites = invites.filter(i => i.status === 'Active')

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" />
          Invite Codes
        </h3>
        <Button
          size="sm"
          onClick={() => generateInvite.mutate({ trainerName })}
          disabled={generateInvite.isPending}
        >
          <Plus className="w-4 h-4 mr-1" />
          {generateInvite.isPending ? 'Generating...' : 'Generate New'}
        </Button>
      </div>

      <div className="grid gap-3">
        {isLoading ? (
          <div className="text-center py-4 text-sm text-muted-foreground">Loading invites...</div>
        ) : activeInvites.length === 0 ? (
          <div className="text-center py-4 text-sm text-muted-foreground border border-dashed rounded-lg">
            No active invites. Generate one to connect with trainees.
          </div>
        ) : (
          activeInvites.map(invite => (
            <Card key={invite.id} className="bg-muted/30 border-none shadow-none">
              <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-md">
                    <span className="font-mono font-bold text-primary tracking-widest">
                      {invite.code}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground font-medium">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Expires {new Date(invite.expiresAt as unknown as string).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => invite.id && handleCopy(invite.code, invite.id)}
                  >
                    {copiedId === invite.id ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:text-red-500"
                    onClick={() => invite.id && revokeInvite.mutate(invite.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
