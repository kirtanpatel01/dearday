import { cn } from '#/lib/utils'

interface UserAvatarProps {
  src?: string | null
  name: string
  size?: 'xs' | 'sm' | 'md'
  className?: string
}

export function UserAvatar({
  src,
  name,
  size = 'sm',
  className,
}: UserAvatarProps) {
  const initials = name
    .replace(/^@/, '')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const sizeClass =
    size === 'xs'
      ? 'size-5 rounded-sm text-[10px]'
      : size === 'md'
        ? 'size-8 rounded-lg text-xs'
        : 'size-7 rounded-md text-[11px]'

  if (src) {
    return (
      <img
        src={src}
        alt={`${name} avatar`}
        className={cn('shrink-0 border object-cover', sizeClass, className)}
      />
    )
  }

  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center border bg-primary/10 font-semibold text-primary',
        sizeClass,
        className,
      )}
    >
      {initials || '?'}
    </div>
  )
}
