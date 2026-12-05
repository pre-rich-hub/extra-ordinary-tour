'use client'

import { useRef, useState } from 'react'
import { ChevronDown, Link2, Loader2, Plus, Upload, X } from 'lucide-react'
import type { GuideSection } from '@/components/layout/guide-sections'
import { adminRequest } from '../../lib/api'
import { imageAccept, prepareImage } from '../../lib/images'
import {
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import {
  ItemControls,
  LinesField,
  TextField,
  moveItem,
  removeItem,
  replaceItem,
} from './editor-parts'

export function isNewSectionId(id: string) {
  return /^section-\d+$/.test(id)
}

function newSectionId(sections: GuideSection[]) {
  const taken = new Set(sections.map((s) => s.id))
  let n = sections.length + 1
  while (taken.has(`section-${n}`)) n++
  return `section-${n}`
}

/** Travel Guide and About Ethiopia: chapters with a photo, text, key facts and links. */
export function GuideEditor({
  value,
  onChange,
}: {
  value: GuideSection[]
  onChange: (value: GuideSection[]) => void
}) {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="space-y-4">
      {value.map((section, index) => (
        <section key={index} className={adminPanelClass}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(open === section.id ? null : section.id)}
              aria-expanded={open === section.id}
              className="flex flex-1 items-center gap-3 text-left"
            >
              <ChevronDown
                size={18}
                className={`shrink-0 text-muted-foreground transition-transform ${
                  open === section.id ? '' : '-rotate-90'
                }`}
              />
              <span>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
                  {section.label || 'New section'}
                </span>
                <span className="block font-serif text-lg text-foreground">
                  {section.title || 'Untitled'}
                </span>
              </span>
            </button>
            <ItemControls
              index={index}
              count={value.length}
              noun="section"
              onMove={(direction) => onChange(moveItem(value, index, direction))}
              onRemove={() => onChange(removeItem(value, index))}
            />
          </div>

          {open === section.id && (
            <SectionFields
              section={section}
              onChange={(next) => onChange(replaceItem(value, index, next))}
            />
          )}
        </section>
      ))}

      <button
        type="button"
        className={adminSecondaryButtonClass}
        onClick={() => {
          const id = newSectionId(value)
          onChange([...value, { id, label: '', eyebrow: '', title: '', paragraphs: [''] }])
          setOpen(id)
        }}
      >
        <Plus size={14} /> Add section
      </button>
    </div>
  )
}

function SectionFields({
  section,
  onChange,
}: {
  section: GuideSection
  onChange: (section: GuideSection) => void
}) {
  const facts = section.facts ?? []
  const links = section.links ?? []
  // A new section gets its web address from its menu label when saved.
  const fresh = isNewSectionId(section.id)

  return (
    <div className="mt-6 space-y-5 border-t border-border pt-6">
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Menu label"
          hint="Short name in the page's section menu."
          value={section.label}
          onChange={(label) => onChange({ ...section, label })}
        />
        <TextField
          label="Small heading"
          hint="Gold line above the title."
          value={section.eyebrow}
          onChange={(eyebrow) => onChange({ ...section, eyebrow })}
        />
      </div>
      <TextField label="Title" value={section.title} onChange={(title) => onChange({ ...section, title })} />
      <LinesField
        label="Text"
        hint="Leave an empty line between paragraphs."
        separator={'\n\n'}
        value={section.paragraphs}
        onChange={(paragraphs) => onChange({ ...section, paragraphs })}
      />

      <ImageField
        image={section.image}
        alt={section.imageAlt}
        onChange={(image, imageAlt) => onChange({ ...section, image, imageAlt })}
      />

      <PairRows
        title="Key facts"
        hint="Shown as a grid of small cards under the text."
        first="Label"
        second="Value"
        rows={facts.map((f) => [f.label, f.value])}
        onChange={(rows) => onChange({ ...section, facts: rows.map(([label, value]) => ({ label, value })) })}
      />
      <PairRows
        title="Links"
        hint="Links under the text. Use a page on this site such as /tours, or a full https:// address."
        first="Link text"
        second="Address"
        rows={links.map((l) => [l.label, l.href])}
        onChange={(rows) => onChange({ ...section, links: rows.map(([label, href]) => ({ label, href })) })}
      />
      {!fresh && (
        <p className="text-xs text-muted-foreground">
          Section address: <code>#{section.id}</code>
        </p>
      )}
    </div>
  )
}

export function ImageField({
  image,
  alt,
  onChange,
  label = 'Photo',
  withAlt = true,
  removable = true,
}: {
  image?: string
  alt?: string
  onChange: (image: string | undefined, alt: string | undefined) => void
  label?: string
  /** Ask for a photo description. */
  withAlt?: boolean
  /** Offer “Remove photo”; off where a photo is required. */
  removable?: boolean
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [linkOpen, setLinkOpen] = useState(false)
  const [link, setLink] = useState('')

  async function upload(file: File) {
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.set('image', await prepareImage(file))
      const result = await adminRequest<{ imageUrl: string }>('/api/v1/admin/pages/images', {
        method: 'POST',
        body,
      })
      onChange(result.imageUrl, alt)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <span className={adminLabelClass}>{label}</span>
      <div className="flex flex-wrap items-start gap-4">
        <div className="relative aspect-[4/3] w-48 overflow-hidden rounded-lg border border-border bg-muted">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full items-center justify-center text-xs text-muted-foreground">
              No photo
            </span>
          )}
          {busy && (
            <span className="absolute inset-0 flex items-center justify-center bg-charcoal/60 text-background">
              <Loader2 size={18} className="animate-spin" />
            </span>
          )}
        </div>
        <div className="min-w-60 flex-1 space-y-3">
          <div className="flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept={imageAccept}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file) void upload(file)
              }}
            />
            <button
              type="button"
              disabled={busy}
              className={adminSecondaryButtonClass}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={14} /> Upload photo
            </button>
            <button
              type="button"
              disabled={busy}
              className={adminSecondaryButtonClass}
              onClick={() => setLinkOpen((v) => !v)}
            >
              <Link2 size={14} /> Paste link
            </button>
            {image && removable && (
              <button
                type="button"
                disabled={busy}
                className={adminSecondaryButtonClass}
                onClick={() => onChange(undefined, undefined)}
              >
                <X size={14} /> Remove photo
              </button>
            )}
          </div>
          {linkOpen && (
            <div className="flex gap-2">
              <input
                type="url"
                value={link}
                placeholder="https://"
                onChange={(e) => setLink(e.target.value)}
                className={adminInputClass}
              />
              <button
                type="button"
                className={adminSecondaryButtonClass}
                disabled={!/^https:\/\/\S+$/i.test(link.trim())}
                onClick={() => {
                  onChange(link.trim(), alt)
                  setLink('')
                  setLinkOpen(false)
                }}
              >
                Use
              </button>
            </div>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
          {image && withAlt && (
            <TextField
              label="Photo description"
              hint="Describes the photo for screen readers and search engines."
              value={alt ?? ''}
              onChange={(next) => onChange(image, next)}
            />
          )}
        </div>
      </div>
    </div>
  )
}

function PairRows({
  title,
  hint,
  first,
  second,
  rows,
  onChange,
}: {
  title: string
  hint: string
  first: string
  second: string
  rows: [string, string][]
  onChange: (rows: [string, string][]) => void
}) {
  return (
    <div>
      <span className={adminLabelClass}>{title}</span>
      <p className="mb-2 text-xs text-muted-foreground">{hint}</p>
      <div className="space-y-2">
        {rows.map(([a, b], index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              aria-label={first}
              placeholder={first}
              value={a}
              onChange={(e) => onChange(replaceItem(rows, index, [e.target.value, b]))}
              className={`${adminInputClass} md:max-w-56`}
            />
            <input
              aria-label={second}
              placeholder={second}
              value={b}
              onChange={(e) => onChange(replaceItem(rows, index, [a, e.target.value]))}
              className={adminInputClass}
            />
            <ItemControls
              index={index}
              count={rows.length}
              noun={title.toLowerCase()}
              onMove={(direction) => onChange(moveItem(rows, index, direction))}
              onRemove={() => onChange(removeItem(rows, index))}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...rows, ['', '']])}
        className="mt-2 inline-flex items-center gap-1 rounded-md border border-dashed border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-accent"
      >
        <Plus size={12} /> Add
      </button>
    </div>
  )
}
