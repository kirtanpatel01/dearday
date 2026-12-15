import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  Trash2Icon,
} from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import type { Entry } from '#/db/schema'
import { formatDisplayDate } from '#/lib/date'
import { isVideoUrl } from '#/lib/media'

interface EntryDetailDialogProps {
  entry: Entry | null
  open: boolean
  isDeleting?: boolean
  onOpenChange: (open: boolean) => void
  onEdit?: (entry: Entry) => void
  onDelete?: (id: number) => void
  readOnly?: boolean
}

export function EntryDetailDialog({
  entry,
  open,
  isDeleting = false,
  onOpenChange,
  onEdit,
  onDelete,
  readOnly = false,
}: EntryDetailDialogProps) {
  const [imageIndex, setImageIndex] = useState(0)
  const [videoIndex, setVideoIndex] = useState(0)

  useEffect(() => {
    setImageIndex(0)
    setVideoIndex(0)
  }, [entry?.id])

  if (!entry) return null

  const media = entry.images ?? []
  const images = media.filter((src) => !isVideoUrl(src))
  const videos = media.filter((src) => isVideoUrl(src))
  const hasMedia = images.length > 0 || videos.length > 0

  const safeImageIndex = images.length > 0 ? imageIndex % images.length : 0
  const safeVideoIndex = videos.length > 0 ? videoIndex % videos.length : 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={
          hasMedia
            ? 'max-h-[82vh] w-[95vw] max-w-5xl overflow-y-auto p-0 sm:max-w-5xl'
            : 'max-h-[82vh] w-[95vw] max-w-2xl overflow-y-auto p-0 sm:max-w-2xl'
        }
      >
        <div
          className={
            hasMedia
              ? 'grid md:grid-cols-[1fr_1.15fr]'
              : 'flex flex-col'
          }
        >
          {/* Left Panel: Header, Metadata & Journal Text */}
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
            <div className="flex flex-col gap-5">
              <DialogHeader className="gap-2.5 text-left">
                <DialogTitle className="pr-8 text-2xl font-bold tracking-tight">
                  {formatDisplayDate(entry.date)}
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Journal entry for {formatDisplayDate(entry.date)}
                </DialogDescription>

                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarIcon className="size-3.5" />
                    {entry.date}
                  </span>
                  {images.length > 0 ? (
                    <span>
                      {images.length}{' '}
                      {images.length === 1 ? 'photo' : 'photos'}
                    </span>
                  ) : null}
                  {videos.length > 0 ? (
                    <span>
                      {videos.length}{' '}
                      {videos.length === 1 ? 'video' : 'videos'}
                    </span>
                  ) : null}
                </div>
              </DialogHeader>

              <Separator />

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground sm:text-base">
                {entry.content}
              </p>
            </div>

            {!readOnly ? (
              <div className="flex items-center gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="min-h-10 sm:min-h-8"
                  onClick={() => onEdit?.(entry)}
                >
                  <PencilIcon data-icon="inline-start" />
                  Edit
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isDeleting}
                      className="min-h-10 text-destructive hover:bg-destructive/10 hover:text-destructive sm:min-h-8"
                    >
                      {isDeleting ? (
                        <Spinner data-icon="inline-start" />
                      ) : (
                        <Trash2Icon data-icon="inline-start" />
                      )}
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently remove your journal entry and
                        media for {formatDisplayDate(entry.date)}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete?.(entry.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ) : null}
          </div>

          {/* Right Panel: Images Section + Videos Section */}
          {hasMedia ? (
            <div className="flex flex-col justify-center gap-5 bg-muted/40 p-6 pt-12 sm:p-8 sm:pt-12">
              {images.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Images</span>
                    <span>
                      {safeImageIndex + 1} / {images.length}
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-xl bg-muted">
                    <img
                      src={images[safeImageIndex]}
                      alt={`Entry photo ${safeImageIndex + 1}`}
                      className="h-56 w-full object-contain sm:h-64"
                    />
                    {images.length > 1 ? (
                      <>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          aria-label="Previous image"
                          onClick={() =>
                            setImageIndex(
                              (prev) =>
                                (prev - 1 + images.length) % images.length,
                            )
                          }
                          className="absolute top-1/2 left-2 size-10 -translate-y-1/2 rounded-full opacity-90 shadow-sm sm:size-8"
                        >
                          <ChevronLeftIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          aria-label="Next image"
                          onClick={() =>
                            setImageIndex((prev) => (prev + 1) % images.length)
                          }
                          className="absolute top-1/2 right-2 size-10 -translate-y-1/2 rounded-full opacity-90 shadow-sm sm:size-8"
                        >
                          <ChevronRightIcon />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {videos.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                    <span>Videos</span>
                    <span>
                      {safeVideoIndex + 1} / {videos.length}
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-xl bg-black">
                    <video
                      key={videos[safeVideoIndex]}
                      src={videos[safeVideoIndex]}
                      controls
                      playsInline
                      preload="metadata"
                      className="h-52 w-full object-contain sm:h-60"
                    />
                    {videos.length > 1 ? (
                      <>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          aria-label="Previous video"
                          onClick={() =>
                            setVideoIndex(
                              (prev) =>
                                (prev - 1 + videos.length) % videos.length,
                            )
                          }
                          className="absolute top-1/2 left-2 size-10 -translate-y-1/2 rounded-full opacity-90 shadow-sm sm:size-8"
                        >
                          <ChevronLeftIcon />
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          aria-label="Next video"
                          onClick={() =>
                            setVideoIndex((prev) => (prev + 1) % videos.length)
                          }
                          className="absolute top-1/2 right-2 size-10 -translate-y-1/2 rounded-full opacity-90 shadow-sm sm:size-8"
                        >
                          <ChevronRightIcon />
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  )
}
