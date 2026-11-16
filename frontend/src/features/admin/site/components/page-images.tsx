'use client'

import { useRef, useState } from 'react'
import { ExternalLink, Link2, Loader2, RotateCcw, Upload } from 'lucide-react'
import { adminRequest } from '../../lib/api'
import { imageAccept, prepareImage } from '../../lib/images'
import {
  adminInputClass,
  adminPanelClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import {
  imagePages,
  imageSlotDefaults,
  type ImageSlot,
  type SiteSettings,
} from '@/features/site/defaults'

type SlotState = { busy?: string; error?: string; saved?: string }

export function PageImages({
  settings,
  onChange,
}: {
  settings: SiteSettings
  /** Updater form, so two uploads finishing together do not undo each other. */
  onChange: (update: (prev: SiteSettings) => SiteSettings) => void
}) {
  const [state, setState] = useState<Partial<Record<ImageSlot, SlotState>>>({})
  const [videoSaving, setVideoSaving] = useState(false)
  const [videoError, setVideoError] = useState('')

  function patch(slot: ImageSlot, value: SlotState) {
    setState((prev) => ({ ...prev, [slot]: value }))
  }

  function withImage(slot: ImageSlot, url: string | null) {
    return (prev: SiteSettings): SiteSettings => {
      const images = { ...prev.images }
      if (url) images[slot] = url
      else delete images[slot]
      return { ...prev, images }
    }
  }

  async function upload(slot: ImageSlot, file: File) {
    patch(slot, { busy: 'Uploading…' })
    try {
      const body = new FormData()
      body.set('image', await prepareImage(file))
      const result = await adminRequest<{ imageUrl: string }>(
        `/api/v1/admin/site-settings/images/${slot}`,
        { method: 'PUT', body },
      )
      onChange(withImage(slot, result.imageUrl))
      patch(slot, { saved: 'New photo is live.' })
    } catch (error) {
      patch(slot, { error: error instanceof Error ? error.message : 'Upload failed.' })
    }
  }

  async function saveLink(slot: ImageSlot, imageUrl: string) {
    patch(slot, { busy: 'Saving…' })
    try {
      const result = await adminRequest<{ imageUrl: string }>(
        `/api/v1/admin/site-settings/images/${slot}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageUrl }),
        },
      )
      onChange(withImage(slot, result.imageUrl))
      patch(slot, { saved: 'New photo is live.' })
    } catch (error) {
      patch(slot, { error: error instanceof Error ? error.message : 'Could not save the link.' })
    }
  }

  async function restore(slot: ImageSlot) {
    patch(slot, { busy: 'Restoring…' })
    try {
      await adminRequest(`/api/v1/admin/site-settings/images/${slot}`, { method: 'DELETE' })
      onChange(withImage(slot, null))
      patch(slot, { saved: 'Original photo restored.' })
    } catch (error) {
      patch(slot, { error: error instanceof Error ? error.message : 'Could not restore.' })
    }
  }

  async function setVideo(on: boolean) {
    setVideoSaving(true)
    setVideoError('')
    // Flip the switch straight away; put it back if the save fails.
    const options = { ...settings.options, homeHeroVideo: on }
    onChange((prev) => ({ ...prev, options }))
    try {
      await adminRequest('/api/v1/admin/site-settings/options', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options),
      })
    } catch (error) {
      onChange((prev) => ({ ...prev, options: { ...prev.options, homeHeroVideo: !on } }))
      setVideoError(error instanceof Error ? error.message : 'Could not save.')
    } finally {
      setVideoSaving(false)
    }
  }

  const videoOn = settings.options.homeHeroVideo !== false

  return (
    <div className="space-y-6">
      {imagePages.map((page) => (
        <section key={page.page} className={adminPanelClass} aria-label={page.page}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-serif text-lg text-foreground">{page.page}</h3>
            <a
              href={`/en${page.path === '/' ? '' : page.path}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              View page <ExternalLink size={12} />
            </a>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {page.slots.map(({ slot, label, hint }) => (
              <SlotEditor
                key={slot}
                slot={slot}
                label={label}
                hint={hint}
                current={settings.images[slot]}
                state={state[slot] ?? {}}
                onUpload={(file) => upload(slot, file)}
                onLink={(url) => saveLink(slot, url)}
                onRestore={() => restore(slot)}
              />
            ))}
          </div>

          {page.path === '/' && (
            <div className="mt-6 rounded-lg border border-border bg-muted/40 p-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={videoOn}
                  disabled={videoSaving}
                  onChange={(e) => setVideo(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">
                    Play the background video over the header photo
                    {videoSaving && <Loader2 size={12} className="ml-2 inline animate-spin" />}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    When this is on, visitors see the header photo only while the video loads (and on slow
                    connections). Turn it off to always show your header photo instead.
                  </span>
                </span>
              </label>
              {videoError && <p className="mt-2 text-xs text-destructive">{videoError}</p>}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}

function SlotEditor({
  slot,
  label,
  hint,
  current,
  state,
  onUpload,
  onLink,
  onRestore,
}: {
  slot: ImageSlot
  label: string
  hint: string
  current: string | undefined
  state: SlotState
  onUpload: (file: File) => void
  onLink: (url: string) => void
  onRestore: () => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState('')
  const custom = Boolean(current)
  const src = current || imageSlotDefaults[slot]
  const busy = Boolean(state.busy)

  return (
    <div data-slot={slot}>
      <div className="mb-2 flex items-center gap-2">
        <p className="text-sm font-medium text-foreground">{label}</p>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
            custom ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
          }`}
        >
          {custom ? 'Your photo' : 'Original'}
        </span>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{hint}</p>

      <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`${label} preview`} className="h-full w-full object-cover" />
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-charcoal/60 text-sm font-medium text-background">
            <Loader2 size={16} className="animate-spin" /> {state.busy}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={imageAccept}
          className="sr-only"
          aria-label={`Upload a new ${label.toLowerCase()}`}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ''
            if (file) onUpload(file)
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className={adminSecondaryButtonClass}
        >
          <Upload size={14} /> Upload new photo
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => setLinkOpen((open) => !open)}
          className={adminSecondaryButtonClass}
        >
          <Link2 size={14} /> Paste link
        </button>
        {custom && (
          <button
            type="button"
            disabled={busy}
            onClick={onRestore}
            className={adminSecondaryButtonClass}
          >
            <RotateCcw size={14} /> Restore original
          </button>
        )}
      </div>

      {linkOpen && (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!link.trim()) return
            onLink(link.trim())
            setLink('')
            setLinkOpen(false)
          }}
        >
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://…"
            aria-label={`Image link for ${label.toLowerCase()}`}
            className={adminInputClass}
          />
          <button type="submit" disabled={busy || !link.trim()} className={adminSecondaryButtonClass}>
            Save
          </button>
        </form>
      )}

      {state.error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {state.error}
        </p>
      )}
      {state.saved && !state.error && !busy && (
        <p role="status" className="mt-2 text-xs text-emerald-700">
          {state.saved}
        </p>
      )}
    </div>
  )
}
