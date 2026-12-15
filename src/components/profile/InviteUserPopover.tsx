import { useQuery } from '@tanstack/react-query'
import { CheckIcon, SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Input } from '#/components/ui/input'
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from '#/components/ui/popover'
import { Spinner } from '#/components/ui/spinner'
import { UserAvatar } from '#/components/ui/user-avatar'
import { useUserAvatars } from '#/hooks/use-avatar'
import { cn } from '#/lib/utils'
import { searchUsersForInvite } from '#/server/shares'

export interface SelectedInviteUser {
  userId: string
  username: string
  name: string | null
}

interface InviteUserPopoverProps {
  currentUserId: string
  selectedUser: SelectedInviteUser | null
  onSelectUser: (user: SelectedInviteUser | null) => void
}

export function InviteUserPopover({
  currentUserId,
  selectedUser,
  onSelectUser,
}: InviteUserPopoverProps) {
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  // Sync input when selectedUser is cleared externally (e.g. after sending invite)
  useEffect(() => {
    if (!selectedUser && inputValue && !open) {
      setInputValue('')
      setDebouncedQuery('')
    }
  }, [selectedUser, inputValue, open])

  // Wait 350ms after the user stops typing before updating the DB search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(inputValue.trim().replace(/^@+/, ''))
    }, 350)
    return () => clearTimeout(timer)
  }, [inputValue])

  const searchQuery = useQuery({
    queryKey: ['invite-user-search', currentUserId, debouncedQuery],
    queryFn: () =>
      searchUsersForInvite({
        data: { currentUserId, query: debouncedQuery },
      }),
    enabled: open && Boolean(currentUserId),
    staleTime: 1000 * 30,
  })

  const users = searchQuery.data ?? []
  const avatars = useUserAvatars(users.map((u) => u.userId))

  function handleInputChange(value: string) {
    setInputValue(value)
    if (selectedUser) {
      onSelectUser(null)
    }
    if (!open) {
      setOpen(true)
    }
  }

  function handlePickUser(user: SelectedInviteUser) {
    onSelectUser(user)
    setInputValue(`@${user.username}`)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="inviteUsername"
            type="text"
            autoComplete="off"
            placeholder="Search by name or username..."
            value={inputValue}
            onFocus={() => setOpen(true)}
            onChange={(e) => handleInputChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </PopoverAnchor>

      <PopoverContent
        align="start"
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="w-[var(--radix-popover-trigger-width)] min-w-64 rounded-xl p-1.5"
      >
        {searchQuery.isFetching ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
            <Spinner />
            <span>Searching users...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No matching users found.
          </div>
        ) : (
          <div className="flex max-h-60 flex-col gap-0.5 overflow-y-auto">
            {users.map((user) => {
              const isSelected = selectedUser?.userId === user.userId
              return (
                <button
                  key={user.userId}
                  type="button"
                  onClick={() => handlePickUser(user)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground',
                    isSelected && 'bg-accent text-accent-foreground',
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <UserAvatar
                      src={avatars[user.userId]}
                      name={user.name || user.username}
                      size="md"
                    />
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-medium">
                        {user.name || user.username}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        @{user.username}
                      </span>
                    </div>
                  </div>
                  {isSelected ? (
                    <CheckIcon className="size-4 shrink-0 text-primary" />
                  ) : null}
                </button>
              )
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
