'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ArrowLeft, ExternalLink, Loader2, RotateCcw, Save } from 'lucide-react'
import type { GuideSection } from '@/components/layout/guide-sections'
import type { LegalBlock, LegalDocument } from '@/features/legal/types'
import {
  editablePages,
  isPageKey,
  pageOriginals,
  samePage,
  type EditablePage,
  type ListItem,
  type PageContent,
  type PageKey,
} from '@/features/site/pages'
import { adminRequest } from '../../lib/api'
import {
  AdminFeedback,
  AdminLoading,
  AdminPageHeader,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import { LegalEditor } from './legal-editor'
import { GuideEditor, isNewSectionId } from './guide-editor'
import { ListEditor } from './list-editor'

const copyOf = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T

export function AdminPageEditor() {
  const params = useParams<{ key: string }>()
  const key = params.key
  if (!isPageKey(key)) {
    return (
      <div className="max-w-5xl p-8">
        <AdminFeedback message="This page cannot be edited here." />
        <BackLink />
      </div>
    )
  }
  return <Editor key={key} pageKey={key} />
}

function BackLink() {
  return (
    <Link
      href="/admin/pages"
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft size={14} /> All pages
    </Link>
  )
}

function Editor({ pageKey }: { pageKey: PageKey }) {
  const page = editablePages.find((p) => p.key === pageKey)!
  const original = pageOriginals[pageKey]

  // `live` is what the website shows now; `draft` is what is being edited.
  const [live, setLive] = useState<PageContent[PageKey] | null>(null)
  const [draft, setDraft] = useState<PageContent[PageKey] | null>(null)
  const [busy, setBusy] = useState<'' | 'saving' | 'resetting'>('')
  const [confirmReset, setConfirmReset] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    adminRequest<PageContent[PageKey] | null>(`/api/v1/admin/pages/${pageKey}`, { cache: 'no-store' })
      .then((saved) => {
        const current = saved ?? original
        setLive(copyOf(current))
        setDraft(copyOf(current))
      })
      .catch((loadError: unknown) =>
        setError(loadError instanceof Error ? loadError.message : 'The page could not be loaded.'),
      )
  }, [pageKey, original])

  const dirty = useMemo(
    () => Boolean(draft && live && !samePage(clean(page, draft), live)),
    [draft, live, pageKey],
  )
  const edited = Boolean(live && !samePage(live, original))

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function update(next: PageContent[PageKey]) {
    setDraft(next)
    setNotice('')
    setConfirmReset(false)
  }

  async function save() {
    if (!draft) return
    setBusy('saving')
    setError('')
    setNotice('')
    try {
      const saved = await adminRequest<PageContent[PageKey]>(`/api/v1/admin/pages/${pageKey}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clean(page, draft)),
      })
      setLive(copyOf(saved))
      setDraft(copyOf(saved))
      setNotice('Saved. The changes are live on the website.')
    } catch (saveError) {
      setError(friendlyError(saveError, page.kind))
    } finally {
      setBusy('')
    }
  }

  async function reset() {
    setBusy('resetting')
    setError('')
    setNotice('')
    try {
      await adminRequest(`/api/v1/admin/pages/${pageKey}`, { method: 'DELETE' })
      setLive(copyOf(original))
      setDraft(copyOf(original))
      setNotice('The original text is back on the website.')
    } catch (resetError) {
      setError(resetError instanceof Error ? resetError.message : 'Could not reset the page.')
    } finally {
      setBusy('')
      setConfirmReset(false)
    }
  }

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`/en${page.path}`}
        target="_blank"
        rel="noreferrer"
        className={adminSecondaryButtonClass}
      >
        View page <ExternalLink size={14} />
      </a>
      {(edited || dirty) &&
        (confirmReset ? (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={reset}
            className={`${adminSecondaryButtonClass} border-destructive text-destructive hover:border-destructive hover:text-destructive`}
          >
            {busy === 'resetting' ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
            Yes, restore the original
          </button>
        ) : (
          <button
            type="button"
            disabled={Boolean(busy)}
            onClick={() => setConfirmReset(true)}
            className={adminSecondaryButtonClass}
          >
            <RotateCcw size={14} /> Reset to original
          </button>
        ))}
      <button
        type="button"
        disabled={!dirty || Boolean(busy)}
        onClick={save}
        className={adminPrimaryButtonClass}
      >
        {busy === 'saving' ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
        Save changes
      </button>
    </div>
  )

  return (
    <div className="max-w-5xl p-8">
      <BackLink />
      <AdminPageHeader
        title={page.name}
        description={
          edited
            ? 'The website shows your edited version of this page.'
            : 'The website shows the original text of this page.'
        }
        action={actions}
      />

      <p className="mb-6 rounded-lg border border-border bg-muted/40 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        You are editing the English text. Once you change it, the German, Spanish and French versions
        of this page show your English text until they are translated again. Reset to original
        brings the original text and its translations back.
      </p>

      <AdminFeedback message={error} />
      <AdminFeedback message={notice} tone="success" />
      {confirmReset && (
        <AdminFeedback message="Restoring the original removes all your changes to this page. Click “Yes, restore the original” to continue." />
      )}

      {!draft ? (
        error ? null : <AdminLoading />
      ) : page.kind === 'list' && page.list ? (
        <ListEditor
          value={draft as unknown as ListItem[]}
          onChange={(next) => update(next as unknown as PageContent[PageKey])}
          {...page.list}
        />
      ) : page.kind === 'legal' ? (
        <LegalEditor value={draft as LegalDocument} onChange={update} />
      ) : (
        <GuideEditor value={draft as GuideSection[]} onChange={update} />
      )}

      {draft && (
        <div className="sticky bottom-0 mt-8 flex items-center justify-end gap-3 border-t border-border bg-background/95 py-4 backdrop-blur">
          {dirty && <span className="text-xs text-muted-foreground">You have unsaved changes.</span>}
          <button
            type="button"
            disabled={!dirty || Boolean(busy)}
            onClick={save}
            className={adminPrimaryButtonClass}
          >
            {busy === 'saving' ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Save changes
          </button>
        </div>
      )}
    </div>
  )
}

const trimmed = (lines: string[]) => lines.map((l) => l.trim()).filter(Boolean)

function cleanBlock(block: LegalBlock): LegalBlock | null {
  switch (block.type) {
    case 'paragraph': {
      const lines = trimmed(block.lines)
      return lines.length ? { type: 'paragraph', lines } : null
    }
    case 'list': {
      const items = trimmed(block.items)
      return items.length ? { type: 'list', items } : null
    }
    case 'subheading':
      return block.text.trim() ? { type: 'subheading', text: block.text.trim() } : null
    case 'note':
      return block.label.trim() || block.text.trim()
        ? { type: 'note', label: block.label.trim(), text: block.text.trim() }
        : null
    case 'table': {
      const rows = block.rows
        .map((row) => row.map((cell) => cell.trim()))
        .filter((row) => row.some(Boolean))
      return { type: 'table', head: block.head.map((cell) => cell.trim()), rows }
    }
  }
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/** Trim the text and drop empty lines, rows and blocks before saving. */
function clean<K extends PageKey>(page: EditablePage, value: PageContent[K]): PageContent[K] {
  if (page.kind === 'list' && page.list) {
    const fields = page.list.fields
    return (value as unknown as ListItem[])
      .map((entry) => {
        const next: ListItem = { ...entry }
        for (const field of fields) {
          const text = (entry[field.name] ?? '').trim()
          if (text || !field.optional) next[field.name] = text
          else delete next[field.name]
        }
        return next
      })
      .filter((entry) => fields.some((f) => entry[f.name])) as unknown as PageContent[K]
  }
  if (page.kind === 'guide') {
    const taken = new Set<string>()
    const all = value as GuideSection[]
    const sections = all.map((section) => {
      let id = section.id
      if (isNewSectionId(id)) {
        const slug = slugify(section.label || section.title)
        if (slug && !taken.has(slug) && !all.some((s) => s.id === slug)) id = slug
      }
      taken.add(id)
      const facts = (section.facts ?? [])
        .map((f) => ({ label: f.label.trim(), value: f.value.trim() }))
        .filter((f) => f.label || f.value)
      const links = (section.links ?? [])
        .map((l) => ({ label: l.label.trim(), href: l.href.trim() }))
        .filter((l) => l.label || l.href)
      const next: GuideSection = {
        id,
        label: section.label.trim(),
        eyebrow: section.eyebrow.trim(),
        title: section.title.trim(),
        paragraphs: trimmed(section.paragraphs),
      }
      if (facts.length) next.facts = facts
      if (links.length) next.links = links
      if (section.image) {
        next.image = section.image
        if (section.imageAlt?.trim()) next.imageAlt = section.imageAlt.trim()
      }
      return next
    })
    return sections as PageContent[K]
  }
  const legal = value as LegalDocument
  const blocks = (list: LegalBlock[]) => list.map(cleanBlock).filter((b): b is LegalBlock => b !== null)
  return {
    title: legal.title.trim(),
    intro: blocks(legal.intro),
    sections: legal.sections.map((s) => ({ heading: s.heading.trim(), content: blocks(s.content) })),
  } as PageContent[K]
}

/** The API's message plus a pointer to the usual cause, since it names no field. */
function friendlyError(error: unknown, kind: EditablePage['kind']): string {
  const message = error instanceof Error ? error.message : 'Unknown error'
  const hint =
    kind === 'list'
      ? 'Check that every required box is filled in, photos are set, and links start with / or https://.'
      : kind === 'guide'
      ? 'Check that every section has a menu label, a small heading, a title and some text, and that links start with / or https://.'
      : 'Check that the document title and every section heading are filled in, and that tables have a header row.'
  return `The page was not saved: ${message}. ${hint}`
}
