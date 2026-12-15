import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  CheckIcon,
  SendIcon,
  UserCheckIcon,
  UsersIcon,
  XIcon,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import {
  InviteUserPopover,
  type SelectedInviteUser,
} from '#/components/profile/InviteUserPopover'
import { Alert, AlertDescription } from '#/components/ui/alert'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '#/components/ui/field'
import { Separator } from '#/components/ui/separator'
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
    <Card>
      <CardHeader>
        <CardTitle>Calendar Sharing</CardTitle>
        <CardDescription>
          Share your memories in read-only mode or view calendars shared with
          you
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="invite">
          <TabsList className="w-full">
            <TabsTrigger value="invite" className="flex-1 gap-1.5">
              <SendIcon className="size-3.5" />
              <span>Invite &amp; Access</span>
            </TabsTrigger>
            <TabsTrigger value="incoming" className="flex-1 gap-1.5">
              <UserCheckIcon className="size-3.5" />
              <span>Requests</span>
              {incoming.length > 0 ? (
                <Badge variant="secondary" className="ml-1 px-1.5">
                  {incoming.length}
                </Badge>
              ) : null}
            </TabsTrigger>
            <TabsTrigger value="shared" className="flex-1 gap-1.5">
              <UsersIcon className="size-3.5" />
              <span>Shared</span>
              {sharedWithMe.length > 0 ? (
                <Badge variant="secondary" className="ml-1 px-1.5">
                  {sharedWithMe.length}
                </Badge>
              ) : null}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invite" className="mt-4 space-y-5">
            <form onSubmit={handleSendInvite}>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="inviteUsername">Invite user</FieldLabel>
                  <div className="flex gap-2">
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
                      disabled={!selectedInviteUser || inviting}
                    >
                      {inviting ? <Spinner /> : null}
                      Send Invite
                    </Button>
                  </div>
                </Field>

                {inviteError ? (
                  <Alert variant="destructive">
                    <AlertDescription>{inviteError}</AlertDescription>
                  </Alert>
                ) : null}
              </FieldGroup>
            </form>

            <Separator />

            <div className="space-y-3">
              <p className="text-sm font-medium">People you invited</p>
              {outgoing.length === 0 ? (
                <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                  You haven&apos;t shared your calendar with anyone yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {outgoing.map((item) => (
                    <div
                      key={item.shareId}
                      className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          src={avatars[item.userId]}
                          name={item.username}
                        />
                        <span className="text-sm font-medium">
                          @{item.username}
                        </span>
                        <Badge variant="secondary">{item.status}</Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevoke(item.shareId)}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="incoming" className="mt-4">
            {incoming.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No pending calendar sharing requests.
              </p>
            ) : (
              <div className="space-y-2">
                {incoming.map((item) => (
                  <div
                    key={item.shareId}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        src={avatars[item.userId]}
                        name={item.username}
                      />
                      <span className="text-sm font-medium">
                        @{item.username}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleRespond(item.shareId, 'accepted')}
                      >
                        <CheckIcon data-icon="inline-start" />
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRespond(item.shareId, 'rejected')}
                      >
                        <XIcon data-icon="inline-start" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="shared" className="mt-4">
            {sharedWithMe.length === 0 ? (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No one has shared their calendar with you yet.
              </p>
            ) : (
              <div className="space-y-2">
                {sharedWithMe.map((item) => (
                  <div
                    key={item.shareId}
                    className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <UserAvatar
                        src={avatars[item.userId]}
                        name={item.username}
                      />
                      <span className="text-sm font-medium">
                        @{item.username}
                      </span>
                      <Badge variant="outline">Read-only</Badge>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        to="/calendar/$username"
                        params={{ username: item.username }}
                      >
                        View Calendar
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
