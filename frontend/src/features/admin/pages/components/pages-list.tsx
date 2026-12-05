'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, Pencil } from 'lucide-react'
import { adminRequest } from '../../lib/api'
import {
  AdminFeedback,
  AdminLoading,
  AdminPageHeader,
  adminPanelClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import { editablePages, pageOriginals, samePage, type PageKey } from '@/features/site/pages'

export function AdminPagesList() {
  const [saved, setSaved] = useState<Record<PageKey, unknown> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminRequest<Record<PageKey, unknown>>('/api/v1/admin/pages', { cache: 'no-store' })
      .then(setSaved)
      .catch((loadError: unknown) =>
        setError(loadError instanceof Error ? loadError.message : 'Pages could not be loaded.'),
      )
  }, [])

  return (
    <div className="max-w-5xl p-8">
      <AdminPageHeader
        title="Pages"
        description="Edit the text and photos of the website's information pages. Changes go live as soon as they are saved."
      />
      <AdminFeedback message={error} />

      {!saved && !error ? (
        <AdminLoading />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {editablePages.map((page) => {
            const current = saved?.[page.key]
            const edited = current != null && !samePage(current, pageOriginals[page.key])
            return (
              <section key={page.key} className={adminPanelClass}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-serif text-xl text-foreground">{page.name}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                      edited ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {edited ? 'Edited' : 'Original'}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{page.description}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link href={`/admin/pages/${page.key}`} className={adminSecondaryButtonClass}>
                    <Pencil size={14} /> Edit page
                  </Link>
                  <a
                    href={`/en${page.path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    View page <ExternalLink size={12} />
                  </a>
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
