import { useRef, useState } from 'react'
import { VideoIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'

import { AspectRatio } from '#/components/ui/aspect-ratio'
import { Button } from '#/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '#/components/ui/empty'
import { Spinner } from '#/components/ui/spinner'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'
import { uploadImage } from '#/server/media'

interface VideoUploadGridProps {
  videos: string[]
  onAddVideos: (newVideos: string[]) => void
  onRemoveVideo: (index: number) => void
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result)
      const base64 = result.split(',')[1] ?? ''
      resolve(base64)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export function VideoUploadGrid({
  videos,
  onAddVideos,
  onRemoveVideo,
}: VideoUploadGridProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const uploadedUrls = await Promise.all(
        Array.from(files).map(async (file) => {
          const base64 = await readFileAsBase64(file)
          const result = await uploadImage({
            data: {
              fileName: file.name,
              contentType: file.type || 'video/mp4',
              base64,
            },
          })
          return result.url
        }),
      )
      onAddVideos(uploadedUrls)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to upload video',
      )
    } finally {
      setIsUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {videos.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <VideoIcon />
            </EmptyMedia>
            <EmptyTitle>No videos attached</EmptyTitle>
            <EmptyDescription>
              Select one or more videos from your device to upload.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              className="min-h-11 sm:min-h-9"
              onClick={() => inputRef.current?.click()}
            >
              {isUploading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <VideoIcon data-icon="inline-start" />
              )}
              {isUploading ? 'Uploading...' : 'Add Videos'}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {videos.map((src, index) => (
              <div
                key={`${src}-${index}`}
                className="group relative overflow-hidden rounded-md bg-muted"
              >
                <AspectRatio ratio={4 / 3}>
                  <video
                    src={src}
                    controls
                    className="size-full object-cover"
                  />
                </AspectRatio>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon-xs"
                      variant="secondary"
                      aria-label={`Remove video ${index + 1}`}
                      onClick={() => onRemoveVideo(index)}
                      className="absolute top-1.5 right-1.5 size-8 opacity-90 shadow-sm transition-opacity group-hover:opacity-100 sm:size-6"
                    >
                      <XIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove video</TooltipContent>
                </Tooltip>
              </div>
            ))}
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isUploading}
              className="min-h-11 sm:min-h-9"
              onClick={() => inputRef.current?.click()}
            >
              {isUploading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <VideoIcon data-icon="inline-start" />
              )}
              {isUploading ? 'Uploading...' : 'Add More Videos'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
