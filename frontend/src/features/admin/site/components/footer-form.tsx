'use client'

import { useState } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { adminRequest } from '../../lib/api'
import {
  AdminFeedback,
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminPrimaryButtonClass,
} from '../../components/admin-primitives'
import {
  footerDefaults,
  footerFieldGroups,
  type FooterField,
  type FooterSettings,
  type SiteSettings,
} from '@/features/site/defaults'

const fields = Object.keys(footerDefaults) as FooterField[]

/** Current value of every field: the admin's change, else the original. */
function effective(footer: FooterSettings): Record<FooterField, string> {
  return Object.fromEntries(
    fields.map((field) => [field, footer[field] ?? footerDefaults[field]]),
  ) as Record<FooterField, string>
}

/**
 * Only values that differ from the original are stored. Untouched text keeps
 * its Spanish, French and German translations; changed text shows as typed in
 * every language.
 */
function changesOnly(values: Record<FooterField, string>): FooterSettings {
  const changes: FooterSettings = {}
  for (const field of fields) {
    const value = values[field].trim()
    if (value && value !== footerDefaults[field]) changes[field] = value
  }
  return changes
}

export function FooterForm({
  settings,
  onChange,
}: {
  settings: SiteSettings
  onChange: (update: (prev: SiteSettings) => SiteSettings) => void
}) {
  const [values, setValues] = useState(() => effective(settings.footer))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const saved = effective(settings.footer)
  const dirty = fields.some((field) => values[field].trim() !== saved[field])

  async function save(event: React.FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const footer = await adminRequest<FooterSettings>('/api/v1/admin/site-settings/footer', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(changesOnly(values)),
      })
      onChange((prev) => ({ ...prev, footer }))
      setValues(effective(footer))
      setNotice('Footer saved. The change is live on every page.')
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The footer could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-6" noValidate>
      <p className="rounded-lg border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
        The footer appears at the bottom of every page. Text you leave unchanged is shown in the visitor’s
        language. <span className="font-medium text-foreground">Text you change is shown exactly as you type it in all
        languages</span>, so keep it short. Use “Restore original” (or empty a field) to go back to the website’s text at any time.
      </p>

      <AdminFeedback message={error} />
      <AdminFeedback message={notice} tone="success" />

      {footerFieldGroups.map((group) => (
        <section key={group.title} className={adminPanelClass}>
          <h3 className="font-serif text-lg text-foreground">{group.title}</h3>
          <p className="mb-5 mt-1 text-xs text-muted-foreground">{group.description}</p>
          <div className="space-y-4">
            {group.fields.map(({ field, label, type }) => {
              const changed = values[field].trim() !== footerDefaults[field]
              const id = `footer-${field}`
              return (
                <div key={field}>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label htmlFor={id} className={`${adminLabelClass} mb-0`}>
                      {label}
                      {changed && (
                        <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                          Changed
                        </span>
                      )}
                    </label>
                    {changed && (
                      <button
                        type="button"
                        onClick={() => setValues((prev) => ({ ...prev, [field]: footerDefaults[field] }))}
                        className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-accent"
                      >
                        <RotateCcw size={11} /> Restore original
                      </button>
                    )}
                  </div>
                  {type === 'textarea' ? (
                    <textarea
                      id={id}
                      rows={3}
                      value={values[field]}
                      onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                      className={adminInputClass}
                    />
                  ) : (
                    <input
                      id={id}
                      type={type}
                      value={values[field]}
                      placeholder={type === 'url' ? 'https://…' : undefined}
                      onChange={(e) => setValues((prev) => ({ ...prev, [field]: e.target.value }))}
                      className={adminInputClass}
                    />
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
          {saving ? 'Saving…' : 'Save footer'}
        </button>
        {dirty && !saving && <span className="text-xs text-muted-foreground">You have unsaved changes.</span>}
      </div>
    </form>
  )
}
