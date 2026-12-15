import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CheckIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import {
  InviteUserPopover,
  type SelectedInviteUser,
} from '#/components/profile/InviteUserPopover'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Spinner } from '#/components/ui/spinner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { UserAvatar } from '#/components/ui/user-avatar'
import { useUserAvatars } from '#/hooks/use-avatar'
import {
  getShareDashboard,
  respondToShareInvite,
  revokeShare,
  sendShareInvite,
} from '#/server/shares'

interface CalendarSharingCardProps {
  userId: string
}

export function CalendarSharingCard({ userId }: CalendarSharingCardProps) {
  const queryClient = useQueryClient()

  const sharesQuery = useQuery({
    queryKey: ['share-dashboard', userId],
    queryFn: () => getShareDashboard({ data: { userId } }),
    enabled: Boolean(userId),
  })

  const [selectedInviteUser, setSelectedInviteUser] =
    useState<SelectedInviteUser | null>(null)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviting, setInviting] = useState(false)

  async function handleSendInvite(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedInviteUser) return

    setInviteError(null)
    setInviting(true)
    try {
      const res = await sendShareInvite({
        data: {
          ownerUserId: userId,
          targetUsername: selectedInviteUser.username,
        },
      })
      if (res.error) {
        setInviteError(res.error)
        return
      }
      setSelectedInviteUser(null)
      await queryClient.invalidateQueries({
        queryKey: ['share-dashboard', userId],
      })
      toast.success(`Invite sent to @${selectedInviteUser.username}`)
    } catch (err) {
      setInviteError(
        err instanceof Error ? err.message : 'Failed to send invite',
      )
    } finally {
      setInviting(false)
    }
  }

  async function handleRespond(
    shareId: number,
    action: 'accepted' | 'rejected',
  ) {
    await respondToShareInvite({
      data: { viewerUserId: userId, shareId, action },
    })
    await queryClient.invalidateQueries({
      queryKey: ['share-dashboard', userId],
    })
    toast.success(action === 'accepted' ? 'Invite accepted' : 'Invite rejected')
  }

  async function handleRevoke(shareId: number) {
    await revokeShare({ data: { ownerUserId: userId, shareId } })
    await queryClient.invalidateQueries({
      queryKey: ['share-dashboard', userId],
    })
    toast.success('Access revoked')
  }

  const outgoing = sharesQuery.data?.outgoing ?? []
  const incoming = sharesQuery.data?.incoming ?? []
  const sharedWithMe = sharesQuery.data?.sharedWithMe ?? []

  const avatars = useUserAvatars([
    ...outgoing.map((i) => i.userId),
    ...incoming.map((i) => i.userId),
    ...sharedWithMe.map((i) => i.userId),
  ])

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">
          Calendar Sharing
        </h2>
        <span className="text-xs text-muted-foreground">Read-only access</span>
      </div>

      <Tabs defaultValue="invite">
        <TabsList className="w-full">
          <TabsTrigger value="invite">
            Invite
          </TabsTrigger>
          <TabsTrigger value="incoming">
            Requests
            {incoming.length > 0 ? (
              <Badge variant="secondary" className="ml-1 px-1.5 text-[10px]">
                {incoming.length}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="shared">
            Shared
            {sharedWithMe.length > 0 ? (
              <Badge variant="secondary" className="ml-1 px-1.5 text-[10px]">
                {sharedWithMe.length}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invite" className="mt-3 flex flex-col gap-3">
          <form onSubmit={handleSendInvite} className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <InviteUserPopover
                currentUserId={userId}
                selectedUser={selectedInviteUser}
                onSelectUser={(user) => {
                  setSelectedInviteUser(user)
                  if (inviteError) setInviteError(null)
                }}
              />
              <Button
                type="submit"
                size="sm"
                disabled={!selectedInviteUser || inviting}
                className="h-9 shrink-0"
              >
                {inviting ? <Spinner data-icon="inline-start" /> : null}
                Send Invite
              </Button>
            </div>

            {inviteError ? (
              <Alert variant="destructive" className="py-2">
                <AlertDescription className="text-xs">
                  {inviteError}
                </AlertDescription>
              </Alert>
            ) : null}
          </form>

          {outgoing.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              You haven&apos;t shared your calendar with anyone yet.
            </p>
          ) : (
            <div className="divide-y">
              {outgoing.map((item) => (
                <div
                  key={item.shareId}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      src={avatars[item.userId]}
                      name={item.username}
                      size="sm"
                    />
                    <span className="truncate text-sm font-medium">
                      @{item.username}
                    </span>
                    <Badge variant="secondary" className="text-[11px]">
                      {item.status}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 shrink-0 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                    onClick={() => handleRevoke(item.shareId)}
                  >
                    Revoke
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="incoming" className="mt-3">
          {incoming.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No pending calendar sharing requests.
            </p>
          ) : (
            <div className="divide-y">
              {incoming.map((item) => (
                <div
                  key={item.shareId}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      src={avatars[item.userId]}
                      name={item.username}
                      size="sm"
                    />
                    <span className="truncate text-sm font-medium">
                      @{item.username}
                    </span>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <Button
                      size="sm"
                      className="h-8 px-2.5 text-xs"
                      onClick={() => handleRespond(item.shareId, 'accepted')}
                    >
                      <CheckIcon data-icon="inline-start" />
                      Accept
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-xs text-muted-foreground"
                      onClick={() => handleRespond(item.shareId, 'rejected')}
                    >
                      <XIcon className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="shared" className="mt-3">
          {sharedWithMe.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No one has shared their calendar with you yet.
            </p>
          ) : (
            <div className="divide-y">
              {sharedWithMe.map((item) => (
                <div
                  key={item.shareId}
                  className="flex items-center justify-between gap-2 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      src={avatars[item.userId]}
                      name={item.username}
                      size="sm"
                    />
                    <span className="truncate text-sm font-medium">
                      @{item.username}
                    </span>
                    <Badge variant="outline" className="text-[11px]">
                      Read-only
                    </Badge>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="h-8 shrink-0 px-2.5 text-xs"
                    asChild
                  >
                    <Link
                      to="/calendar/$username"
                      params={{ username: item.username }}
                    >
                      View
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  )
}
