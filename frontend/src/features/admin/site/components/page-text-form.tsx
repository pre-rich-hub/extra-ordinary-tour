'use client'

import { useState } from 'react'
import { ExternalLink, Loader2, RotateCcw } from 'lucide-react'
import { adminRequest } from '../../lib/api'
import {
  AdminFeedback,
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminPrimaryButtonClass,
} from '../../components/admin-primitives'
import type { SiteSettings } from '@/features/site/defaults'
import { textFields, textPages, type PageTextSettings } from '@/features/site/page-text'

const keys = Object.keys(textFields)

/** Current value of every field: the admin's change, else the original. */
function effective(text: PageTextSettings): Record<string, string> {
  return Object.fromEntries(keys.map((key) => [key, text[key] ?? textFields[key].default.trim()]))
}

/** Only values that differ from the original are stored, so the rest stay translated. */
function changesOnly(values: Record<string, string>): PageTextSettings {
  const changes: PageTextSettings = {}
  for (const key of keys) {
    const value = values[key].trim()
    if (value && value !== textFields[key].default.trim()) changes[key] = value
  }
  return changes
}

export function PageTextForm({
  settings,
  onChange,
}: {
  settings: SiteSettings
  onChange: (update: (prev: SiteSettings) => SiteSettings) => void
}) {
  const [values, setValues] = useState(() => effective(settings.text))
  const [pageIndex, setPageIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const saved = effective(settings.text)
  const changedOn = (page: (typeof textPages)[number]) =>
    page.groups.some((g) => g.fields.some((f) => values[f.key].trim() !== saved[f.key]))
  const dirty = keys.some((key) => values[key].trim() !== saved[key])
  const page = textPages[pageIndex]

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const text = await adminRequest<PageTextSettings>('/api/v1/admin/site-settings/text', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changesOnly(values)),
      })
      onChange((prev) => ({ ...prev, text }))
      setValues(effective(text))
      setNotice('Page text saved. The changes are live on the website.')
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `${saveError.message}. Links must start with / (a page on this site) or https://.`
          : 'The page text could not be saved.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <p className="rounded-lg border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
        Text you leave unchanged is shown in the visitor’s language.{' '}
        <span className="font-medium text-foreground">
          Text you change is shown exactly as you type it in all languages
        </span>{' '}
        until it is translated. Use “Restore original” (or empty a field) to go back to the website’s text at any time.
      </p>

      <AdminFeedback message={error} />
      <AdminFeedback message={notice} tone="success" />

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pages">
        {textPages.map((p, i) => (
          <button
            key={p.path}
            type="button"
            role="tab"
            aria-selected={i === pageIndex}
            onClick={() => setPageIndex(i)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              i === pageIndex
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-accent hover:text-accent'
            }`}
          >
            {p.page}
            {changedOn(p) && <span className="ml-1.5" aria-label="unsaved changes">•</span>}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h3 className="font-serif text-2xl text-foreground">{page.page}</h3>
        <a
          href={`/en${page.path}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
        >
          View page <ExternalLink size={12} />
        </a>
      </div>

      {page.groups.map((group) => (
        <section key={group.title} className={adminPanelClass}>
          <h4 className="font-serif text-lg text-foreground">{group.title}</h4>
          <p className="mb-5 mt-1 text-xs text-muted-foreground">{group.hint}</p>
          <div className="space-y-4">
            {group.fields.map((field) => {
              const value = values[field.key]
              const changed = value.trim() !== field.default.trim()
              const id = `text-${field.key}`
              const set = (next: string) => setValues((prev) => ({ ...prev, [field.key]: next }))
              return (
                <div key={field.key}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor={id} className={`${adminLabelClass} mb-0`}>
                      {field.label}
                      {changed && (
                        <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                          Changed
                        </span>
                      )}
                    </label>
                    {changed && (
                      <button
                        type="button"
                        onClick={() => set(field.default.trim())}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-accent"
                      >
                        <RotateCcw size={11} /> Restore original
                      </button>
                    )}
                  </div>
                  {field.long ? (
                    <textarea
                      id={id}
                      rows={4}
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      className={adminInputClass}
                    />
                  ) : (
                    <input
                      id={id}
                      type="text"
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      className={adminInputClass}
                    />
                  )}
                  {field.link && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      A page on this site such as /contact, or a full address starting with https://
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}

      <div className="sticky bottom-0 -mx-2 flex items-center gap-3 border-t border-border bg-background/95 px-2 py-4 backdrop-blur">
        <button type="submit" disabled={saving || !dirty} className={adminPrimaryButtonClass}>
          {saving && <Loader2 size={14} className="animate-spin" />}
          {saving ? 'Saving…' : 'Save page text'}
        </button>
        {dirty && !saving && (
          <span className="text-xs text-muted-foreground">You have unsaved changes (all pages are saved together).</span>
        )}
      </div>
    </form>
  )
}
