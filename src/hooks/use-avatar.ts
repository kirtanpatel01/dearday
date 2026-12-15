import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import {
  fetchAvatarsByUserIds,
  fetchMyAvatar,
  uploadMyAvatar,
} from '#/lib/avatar'

export function useMyAvatar(userId?: string) {
  const queryClient = useQueryClient()

  const avatarQuery = useQuery({
    queryKey: ['my-avatar', userId],
    queryFn: fetchMyAvatar,
    enabled: Boolean(userId),
    staleTime: 1000 * 60 * 30,
    retry: false,
  })

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      uploadMyAvatar(file, avatarQuery.data?.updatedAt),
    onSuccess: (data) => {
      queryClient.setQueryData(['my-avatar', userId], data)
      toast.success('Profile photo updated')
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'Failed to update photo',
      )
    },
  })

  return {
    avatarUrl: avatarQuery.data?.avatarUrl ?? null,
    isLoadingAvatar: avatarQuery.isLoading,
    uploadAvatar: uploadMutation.mutate,
    isUploadingAvatar: uploadMutation.isPending,
  }
}

export function useUserAvatars(userIds: string[]) {
  const sortedIds = Array.from(new Set(userIds.filter(Boolean))).sort()

  const query = useQuery({
    queryKey: ['user-avatars', sortedIds],
    queryFn: () => fetchAvatarsByUserIds(sortedIds),
    enabled: sortedIds.length > 0,
    staleTime: 1000 * 60 * 30,
    retry: false,
  })

  return query.data ?? {}
}
