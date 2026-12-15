import { useState } from 'react'
import { SaveIcon } from 'lucide-react'

import { ImageUploadGrid } from '#/components/entry/ImageUploadGrid'
import { VideoUploadGrid } from '#/components/entry/VideoUploadGrid'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  Field,
  FieldError,
} from '#/components/ui/field'
import { Spinner } from '#/components/ui/spinner'
import { Separator } from '#/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { Textarea } from '#/components/ui/textarea'
import { formatDisplayDate } from '#/lib/date'
import { isVideoUrl } from '#/lib/media'

interface EntryFormProps {
  date: string
  initialContent?: string
  initialImages?: string[]
  isEdit?: boolean
  isSaving: boolean
  onCancel: () => void
  onSave: (data: { date: string; content: string; images: string[] }) => void
}

export function EntryForm({
  date,
  initialContent = '',
  initialImages = [],
  isEdit = false,
  isSaving,
  onCancel,
  onSave,
}: EntryFormProps) {
  const [content, setContent] = useState(initialContent)
  const [images, setImages] = useState<string[]>(() =>
    initialImages.filter((src) => !isVideoUrl(src)),
  )
  const [videos, setVideos] = useState<string[]>(() =>
    initialImages.filter((src) => isVideoUrl(src)),
  )
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!content.trim()) {
      setError('Please write something for this day before saving.')
      return
    }
    setError(null)
    onSave({ date, content: content.trim(), images: [...images, ...videos] })
  }

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle>{formatDisplayDate(date)}</CardTitle>
            <span className="text-xs text-muted-foreground">
              {wordCount} {wordCount === 1 ? 'word' : 'words'}
            </span>
          </div>
          <CardDescription>
            {isEdit
              ? 'Update your journal entry, photos, and videos for this day.'
              : 'Write about your day and attach any photos or videos.'}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
            <Field data-invalid={Boolean(error) || undefined}>
              <Textarea
                id="entry-content"
                placeholder="How was your day?"
                value={content}
                aria-invalid={Boolean(error) || undefined}
                onChange={(e) => {
                  setContent(e.target.value)
                  if (error) setError(null)
                }}
                className="h-44 resize-none sm:h-80"
              />
              {error && <FieldError>{error}</FieldError>}
            </Field>

            <Tabs defaultValue="images">
              <TabsList className="w-full sm:w-fit">
                <TabsTrigger value="images" className="flex-1 sm:flex-none">Images</TabsTrigger>
                <TabsTrigger value="videos" className="flex-1 sm:flex-none">Videos</TabsTrigger>
              </TabsList>
              <TabsContent value="images" forceMount className="data-[state=inactive]:hidden">
                <ImageUploadGrid
                  images={images}
                  onAddImages={(newImages) =>
                    setImages((prev) => [...prev, ...newImages])
                  }
                  onRemoveImage={(index) =>
                    setImages((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              </TabsContent>
              <TabsContent value="videos" forceMount className="data-[state=inactive]:hidden">
                <VideoUploadGrid
                  videos={videos}
                  onAddVideos={(newVideos) =>
                    setVideos((prev) => [...prev, ...newVideos])
                  }
                  onRemoveVideo={(index) =>
                    setVideos((prev) => prev.filter((_, i) => i !== index))
                  }
                />
              </TabsContent>
            </Tabs>
          </div>
        </CardContent>

        <Separator />

        <CardFooter>
          <div className="flex w-full justify-end gap-2">
            <Button type="button" variant="outline" onClick={onCancel} className="min-h-11 flex-1 sm:min-h-9 sm:flex-none">
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving} className="min-h-11 flex-1 sm:min-h-9 sm:flex-none">
              {isSaving ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <SaveIcon data-icon="inline-start" />
              )}
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </form>
  )
}
