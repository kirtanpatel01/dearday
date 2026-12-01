import { useState } from 'react'
import { CalendarIcon, SaveIcon } from 'lucide-react'

import { ImageUploadGrid } from '#/components/entry/ImageUploadGrid'
import { Badge } from '#/components/ui/badge'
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
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '#/components/ui/field'
import { Separator } from '#/components/ui/separator'
import { Spinner } from '#/components/ui/spinner'
import { Textarea } from '#/components/ui/textarea'
import { formatDisplayDate } from '#/lib/date'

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
  const [images, setImages] = useState<string[]>(initialImages)
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!content.trim()) {
      setError('Please write something for this day before saving.')
      return
    }
    setError(null)
    onSave({ date, content: content.trim(), images })
  }

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <CalendarIcon className="size-3" />
              <span>{date}</span>
            </Badge>
          </div>
          <CardTitle>{formatDisplayDate(date)}</CardTitle>
          <CardDescription>
            {isEdit
              ? 'Update your journal entry and photos for this day.'
              : 'Write about your day and attach any photos.'}
          </CardDescription>
        </CardHeader>

        <Separator />

        <CardContent className="py-6">
          <FieldGroup>
            <Field data-invalid={Boolean(error) || undefined}>
              <FieldLabel htmlFor="entry-content">Journal Entry</FieldLabel>
              <Textarea
                id="entry-content"
                placeholder="How was your day?"
                rows={6}
                value={content}
                aria-invalid={Boolean(error) || undefined}
                onChange={(e) => {
                  setContent(e.target.value)
                  if (error) setError(null)
                }}
              />
              {error ? (
                <FieldError>{error}</FieldError>
              ) : (
                <FieldDescription>
                  Your entry will be saved to your Dearday calendar.
                </FieldDescription>
              )}
            </Field>

            <Field>
              <FieldLabel>Photos</FieldLabel>
              <ImageUploadGrid
                images={images}
                onAddImages={(newImages) =>
                  setImages((prev) => [...prev, ...newImages])
                }
                onRemoveImage={(index) =>
                  setImages((prev) => prev.filter((_, i) => i !== index))
                }
              />
            </Field>
          </FieldGroup>
        </CardContent>

        <Separator />

        <CardFooter className="justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <SaveIcon data-icon="inline-start" />
            )}
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}
