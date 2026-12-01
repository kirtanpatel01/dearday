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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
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

        <div className="flex flex-col gap-4">
          <ScrollArea className="max-h-48 pr-3">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {entry.content}
            </p>
          </ScrollArea>

          {entry.images.length > 0 && (
            <div className="px-6 sm:px-8">
              <Carousel opts={{ align: 'start' }} className="w-full">
                <CarouselContent>
                  {entry.images.map((src, index) => (
                    <CarouselItem key={`${entry.id}-img-${index}`}>
                      <AspectRatio
                        ratio={16 / 9}
                        className="overflow-hidden rounded-md border bg-muted"
                      >
                        <img
                          src={src}
                          alt={`Entry attachment ${index + 1}`}
                          className="size-full object-cover"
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
        </div>

        <Separator />

        <DialogFooter className="flex-row justify-between sm:justify-between">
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
                  This will permanently remove your journal entry and images for{' '}
                  {formatDisplayDate(entry.date)}.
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
      </DialogContent>
    </Dialog>
  )
}
