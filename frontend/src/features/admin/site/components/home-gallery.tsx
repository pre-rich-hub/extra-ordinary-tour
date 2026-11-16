'use client'

import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, Check, Loader2, Pencil, Trash2, Upload, X } from 'lucide-react'
import { adminRequest, reorderGallery } from '../../lib/api'
import { imageAccept, uploadGalleryImages } from '../../lib/images'
import {
  AdminFeedback,
  AdminLoading,
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'

type GalleryImage = {
  id: number
  imageUrl: string
  tourId: number | null
  location: string | null
  caption: string | null
}

const iconButton =
  'flex h-8 w-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30'

/**
 * The "Gallery" slideshow on the homepage. Only images not tied to a tour
 * belong here; tour photos are managed on each tour.
 */
export function HomeGallery() {
  const [images, setImages] = useState<GalleryImage[] | null>(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [location, setLocation] = useState('')
  const [caption, setCaption] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')
  const [editing, setEditing] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  const load = useCallback(async () => {
    try {
      const all = await adminRequest<GalleryImage[]>('/api/v1/admin/gallery', { cache: 'no-store' })
      setImages(all.filter((image) => image.tourId === null))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'The gallery could not be loaded.')
      setImages([])
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function move(index: number, direction: -1 | 1) {
    if (!images) return
    const next = [...images]
    const target = index + direction
    ;[next[index], next[target]] = [next[target], next[index]]
    const previous = images
    setImages(next)
    setBusy(true)
    setError('')
    try {
      await reorderGallery(null, next.map((image) => image.id))
    } catch (moveError) {
      setImages(previous)
      setError(moveError instanceof Error ? moveError.message : 'The new order could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: number) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await adminRequest(`/api/v1/admin/gallery/${id}`, { method: 'DELETE' })
      setImages((prev) => prev?.filter((image) => image.id !== id) ?? null)
      setNotice('Photo deleted.')
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'The photo could not be deleted.')
    } finally {
      setConfirmDelete(null)
      setBusy(false)
    }
  }

  async function saveDetails(id: number, details: { location: string; caption: string }) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await adminRequest(`/api/v1/admin/gallery/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      })
      setImages((prev) =>
        prev?.map((image) =>
          image.id === id ? { ...image, location: details.location, caption: details.caption } : image,
        ) ?? null,
      )
      setEditing(null)
      setNotice('Photo details saved.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The details could not be saved.')
    } finally {
      setBusy(false)
    }
  }

  async function add(event: React.FormEvent) {
    event.preventDefault()
    if (files.length === 0) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await uploadGalleryImages(files, { location, caption }, (done, total) =>
        setUploadStatus(done < total ? `Uploading photo ${done + 1} of ${total}…` : ''),
      )
      setNotice(files.length === 1 ? 'Photo added.' : `${files.length} photos added.`)
      setFiles([])
      setLocation('')
      setCaption('')
      setFileInputKey((key) => key + 1)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'The photos could not be added.')
    } finally {
      setUploadStatus('')
      setBusy(false)
      await load()
    }
  }

  if (images === null) return <AdminLoading />

  return (
    <div className="space-y-6">
      <AdminFeedback message={error} />
      <AdminFeedback message={notice} tone="success" />

      <section className={adminPanelClass}>
        <h3 className="mb-1 font-serif text-lg text-foreground">Add photos</h3>
        <p className="mb-5 text-xs text-muted-foreground">
          New photos are added at the end of the slideshow. Large phone photos are resized automatically.
        </p>
        <form onSubmit={add} className="space-y-4">
          <input
            key={fileInputKey}
            type="file"
            multiple
            accept={imageAccept}
            aria-label="Choose photos for the homepage gallery"
            onChange={(e) => setFiles(Array.from(e.target.files ?? []))}
            className="block w-full cursor-pointer text-sm text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gallery-location" className={adminLabelClass}>
                Place <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input
                id="gallery-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Lalibela"
                className={adminInputClass}
              />
            </div>
            <div>
              <label htmlFor="gallery-caption" className={adminLabelClass}>
                Caption <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <input
                id="gallery-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="A sentence about the photo"
                className={adminInputClass}
              />
            </div>
          </div>
          {files.length > 1 && (
            <p className="text-xs text-muted-foreground">
              The place and caption apply to all {files.length} photos. You can change each one afterwards.
            </p>
          )}
          <button type="submit" disabled={busy || files.length === 0} className={adminPrimaryButtonClass}>
            {uploadStatus ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
            {uploadStatus || (files.length > 1 ? `Add ${files.length} photos` : 'Add photo')}
          </button>
        </form>
      </section>

      <section className={adminPanelClass}>
        <h3 className="mb-1 font-serif text-lg text-foreground">Slideshow order</h3>
        <p className="mb-5 text-xs text-muted-foreground">
          {images.length === 0
            ? 'No photos yet. Until you add some, the homepage shows the website’s original gallery photos.'
            : 'The slideshow plays in this order. Changes are saved straight away.'}
        </p>
        <ul className="space-y-2">
          {images.map((image, index) => (
            <li key={image.id} className="rounded-lg border border-border bg-card p-2">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.imageUrl}
                  alt={image.caption || image.location || `Gallery photo ${index + 1}`}
                  className="h-16 w-24 shrink-0 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-foreground">
                    {image.location || <span className="text-muted-foreground">No place</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{image.caption || 'No caption'}</p>
                </div>
                {confirmDelete === image.id ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-destructive">Delete this photo?</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(image.id)}
                      className="rounded bg-destructive px-2 py-1 font-medium text-white"
                    >
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(null)}
                      className="rounded px-2 py-1 text-muted-foreground hover:bg-muted"
                    >
                      Keep
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditing(editing === image.id ? null : image.id)}
                      className={iconButton}
                      title="Edit place and caption"
                      aria-label="Edit place and caption"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, -1)}
                      disabled={busy || index === 0}
                      className={iconButton}
                      title="Move up"
                      aria-label="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, 1)}
                      disabled={busy || index === images.length - 1}
                      className={iconButton}
                      title="Move down"
                      aria-label="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(image.id)}
                      disabled={busy}
                      className={`${iconButton} hover:bg-red-50 hover:text-red-600`}
                      title="Delete photo"
                      aria-label="Delete photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                )}
              </div>
              {editing === image.id && (
                <DetailsForm
                  image={image}
                  busy={busy}
                  onCancel={() => setEditing(null)}
                  onSave={(details) => saveDetails(image.id, details)}
                />
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function DetailsForm({
  image,
  busy,
  onCancel,
  onSave,
}: {
  image: GalleryImage
  busy: boolean
  onCancel: () => void
  onSave: (details: { location: string; caption: string }) => void
}) {
  const [location, setLocation] = useState(image.location ?? '')
  const [caption, setCaption] = useState(image.caption ?? '')
  return (
    <form
      className="mt-3 grid gap-3 border-t border-border pt-3 sm:grid-cols-[1fr_2fr_auto]"
      onSubmit={(e) => {
        e.preventDefault()
        onSave({ location, caption })
      }}
    >
      <input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Place"
        aria-label="Place"
        className={adminInputClass}
      />
      <input
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption"
        aria-label="Caption"
        className={adminInputClass}
      />
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={adminSecondaryButtonClass} aria-label="Save details">
          <Check size={14} /> Save
        </button>
        <button type="button" onClick={onCancel} className={adminSecondaryButtonClass} aria-label="Cancel editing">
          <X size={14} />
        </button>
      </div>
    </form>
  )
}
