import { PencilIcon, Trash2Icon } from 'lucide-react'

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
import { Badge } from '#/components/ui/badge'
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
  isDeleting: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (entry: Entry) => void
  onDelete: (id: number) => void
}

export function EntryDetailDialog({
  entry,
  open,
  isDeleting,
  onOpenChange,
  onEdit,
  onDelete,
}: EntryDetailDialogProps) {
  if (!entry) return null

  const hasImages = entry.images.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div
          className={
            hasImages
              ? 'grid md:grid-cols-[1.2fr_1fr]'
              : 'flex flex-col gap-4'
          }
        >
          {hasImages && (
            <div className="relative flex items-center justify-center bg-muted/60 p-4 md:min-h-[420px] md:border-r md:p-6">
              <Carousel opts={{ align: 'start' }}>
                <CarouselContent>
                  {entry.images.map((src, index) => (
                    <CarouselItem key={`${entry.id}-img-${index}`}>
                      <AspectRatio ratio={4 / 3}>
                        <img
                          src={src}
                          alt={`Entry attachment ${index + 1}`}
                          className="size-full rounded-lg border object-cover"
                        />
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
              hasImages ? 'flex flex-col justify-between p-6' : 'contents'
            }
          >
            <div className="flex flex-col gap-4">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{entry.date}</Badge>
                </div>
                <DialogTitle>{formatDisplayDate(entry.date)}</DialogTitle>
                <DialogDescription>
                  Journal entry saved for this day.
                </DialogDescription>
              </DialogHeader>

              <Separator />

              <ScrollArea>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                  {entry.content}
                </p>
              </ScrollArea>
            </div>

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
                        images for {formatDisplayDate(entry.date)}.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(entry.id)}>
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>

                <Button onClick={() => onEdit(entry)}>
                  <PencilIcon data-icon="inline-start" />
                  Edit
                </Button>
              </DialogFooter>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
