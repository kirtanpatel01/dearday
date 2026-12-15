import { PencilIcon, Trash2Icon } from 'lucide-react'

import { isVideoUrl } from '#/lib/media'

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
import { AspectRatio } from '#/components/ui/aspect-ratio'
import { Button } from '#/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '#/components/ui/carousel'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { ScrollArea } from '#/components/ui/scroll-area'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import type { Entry } from '#/db/schema'
import { formatDisplayDate } from '#/lib/date'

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
  if (!entry) return null

  const hasMedia = entry.images.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
        <div
          className={
            hasMedia
              ? 'grid md:grid-cols-[1.2fr_1fr]'
              : 'flex flex-col gap-4'
          }
        >
          {hasMedia && (
            <div className="relative flex items-center justify-center bg-muted/60 p-4 md:min-h-[420px] md:border-r md:p-6">
              <Carousel opts={{ align: 'start' }}>
                <CarouselContent>
                  {entry.images.map((src, index) => (
                    <CarouselItem key={`${entry.id}-media-${index}`}>
                      <AspectRatio ratio={4 / 3}>
                        {isVideoUrl(src) ? (
                          <video
                            src={src}
                            controls
                            playsInline
                            preload="metadata"
                            className="size-full rounded-lg border bg-black object-contain"
                          />
                        ) : (
                          <img
                            src={src}
                            alt={`Entry attachment ${index + 1}`}
                            className="size-full rounded-lg border object-cover"
                          />
                        )}
                      </AspectRatio>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {entry.images.length > 1 && (
                  <>
                    <CarouselPrevious />
                    <CarouselNext />
                  </>
                )}
              </Carousel>
            </div>
          )}

          <div
            className={
              hasMedia ? 'flex flex-col justify-between p-6' : 'contents'
            }
          >
            <div className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>{formatDisplayDate(entry.date)}</DialogTitle>
                <DialogDescription className="sr-only">
                  Journal entry for {formatDisplayDate(entry.date)}
                </DialogDescription>
              </DialogHeader>

              <Separator />

              <ScrollArea>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {entry.content}
                </p>
              </ScrollArea>
            </div>

            {!readOnly ? (
              <div className="mt-4 flex flex-col gap-4">
                <Separator />

                <DialogFooter>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isDeleting}>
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
                        <AlertDialogAction
                          onClick={() => onDelete?.(entry.id)}
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <Button onClick={() => onEdit?.(entry)}>
                    <PencilIcon data-icon="inline-start" />
                    Edit
                  </Button>
                </DialogFooter>
              </div>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
