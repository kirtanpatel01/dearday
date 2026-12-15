import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { AppHeader } from '#/components/layout/AppHeader'
import { Container } from '#/components/layout/Container'
import { AccountDetailsCard } from '#/components/profile/AccountDetailsCard'
import { CalendarSharingCard } from '#/components/profile/CalendarSharingCard'
import { ProfileSummaryCard } from '#/components/profile/ProfileSummaryCard'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import { useMyAvatar } from '#/hooks/use-avatar'
import { authClient } from '#/lib/auth'
import { getUserProfile } from '#/server/auth'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const navigate = useNavigate()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const userId = session?.user?.id
  const [showEdit, setShowEdit] = useState(false)

  const profileQuery = useQuery({
    queryKey: ['user-profile', userId],
    queryFn: () => getUserProfile({ data: { userId: userId! } }),
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 5,
  })

  const { avatarUrl, isUploadingAvatar, uploadAvatar } = useMyAvatar(userId)

  useEffect(() => {
    if (!isSessionPending && !session?.user) {
      navigate({ to: '/login', replace: true })
    }
  }, [isSessionPending, session, navigate])

  async function handleSignOut() {
    await authClient.signOut()
    await navigate({ to: '/' })
  }

  const isAuthLoading = isSessionPending || !session?.user

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppHeader />

      {isAuthLoading ? (
        <main className="flex flex-1 items-center justify-center py-8">
          <Container className="flex items-center justify-center">
            <Spinner />
          </Container>
        </main>
      ) : (
        <main className="flex-1 py-4 sm:py-6">
          <Container className="flex flex-col gap-5">
            <ProfileSummaryCard
              displayName={session.user.name || 'User'}
              username={profileQuery.data?.username}
              email={session.user.email}
              avatarUrl={avatarUrl}
              isUploadingAvatar={isUploadingAvatar}
              isEditing={showEdit}
              onToggleEdit={() => setShowEdit((prev) => !prev)}
              onUploadAvatar={uploadAvatar}
              onSignOut={handleSignOut}
            />

            <Separator />

            <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr] lg:gap-10">
              <div className={showEdit ? 'block' : 'hidden lg:block'}>
                <AccountDetailsCard
                  userId={session.user.id}
                  email={session.user.email}
                  initialName={session.user.name}
                  initialUsername={profileQuery.data?.username}
                />
              </div>

              <CalendarSharingCard userId={session.user.id} />
            </div>
          </Container>
        </main>
      )}
    </div>
  )
}
