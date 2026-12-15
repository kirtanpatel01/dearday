import { useRef, useState } from 'react'
import { ImagePlusIcon, XIcon } from 'lucide-react'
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

interface ImageUploadGridProps {
  images: string[]
  onAddImages: (newImages: string[]) => void
  onRemoveImage: (index: number) => void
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

export function ImageUploadGrid({
  images,
  onAddImages,
  onRemoveImage,
}: ImageUploadGridProps) {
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
              contentType: file.type || 'image/jpeg',
              base64,
            },
          })
          return result.url
        }),
      )
      onAddImages(uploadedUrls)
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Failed to upload image',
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
        accept="image/*"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />

      {images.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImagePlusIcon />
            </EmptyMedia>
            <EmptyTitle>No photos attached</EmptyTitle>
            <EmptyDescription>
              Select one or more images from your device to upload.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              disabled={isUploading}
              className="min-h-11 sm:min-h-9"
              onClick={() => inputRef.current?.click()}
            >
              {isUploading ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <ImagePlusIcon data-icon="inline-start" />
              )}
              {isUploading ? 'Uploading...' : 'Add Images'}
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((src, index) => (
              <div
                key={`upload-${index}`}
                className="group relative overflow-hidden rounded-md bg-muted"
              >
                <AspectRatio ratio={1}>
                  <img
                    src={src}
                    alt={`Selected upload ${index + 1}`}
                    className="size-full object-cover"
                  />
                </AspectRatio>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon-xs"
                      onClick={() => onRemoveImage(index)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute top-1.5 right-1.5 size-8 sm:size-6"
                    >
                      <XIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove image</TooltipContent>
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
                <ImagePlusIcon data-icon="inline-start" />
              )}
              {isUploading ? 'Uploading...' : 'Add More Images'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
