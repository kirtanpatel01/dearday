import { useRef } from 'react'
import { ImagePlusIcon, XIcon } from 'lucide-react'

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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '#/components/ui/tooltip'

interface ImageUploadGridProps {
  images: string[]
  onAddImages: (newImages: string[]) => void
  onRemoveImage: (index: number) => void
}

function readFilesAsDataUrls(files: FileList): Promise<string[]> {
  return Promise.all(
    Array.from(files).map(
      (file) =>
        new Promise<string>((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(String(reader.result))
          reader.onerror = () => reject(reader.error)
          reader.readAsDataURL(file)
        }),
    ),
  )
}

export function ImageUploadGrid({
  images,
  onAddImages,
  onRemoveImage,
}: ImageUploadGridProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (!files || files.length === 0) return
    const dataUrls = await readFilesAsDataUrls(files)
    onAddImages(dataUrls)
    event.target.value = ''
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
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <ImagePlusIcon />
            </EmptyMedia>
            <EmptyTitle>No photos attached</EmptyTitle>
            <EmptyDescription>
              Select one or more images from your device (stored locally for now).
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              variant="outline"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlusIcon data-icon="inline-start" />
              Add Images
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((src, index) => (
              <div
                key={`upload-${index}`}
                className="group relative overflow-hidden rounded-md border bg-muted"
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
                      className="absolute top-1.5 right-1.5"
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
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlusIcon data-icon="inline-start" />
              Add More Images
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
