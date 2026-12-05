'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { adminRequest } from '../../lib/api'
import { AdminFeedback, AdminLoading, AdminPageHeader } from '../../components/admin-primitives'
import { emptySiteSettings, type SiteSettings } from '@/features/site/defaults'
import { PageImages } from './page-images'
import { HomeGallery } from './home-gallery'
import { FooterForm } from './footer-form'
import { PageTextForm } from './page-text-form'

const tabs = [
  { id: 'photos', label: 'Page photos', description: 'Header photos and bottom banners on each page.' },
  { id: 'text', label: 'Page text', description: 'Headings, introductions and banner text on each page.' },
  { id: 'gallery', label: 'Homepage gallery', description: 'The photo slideshow on the homepage.' },
  { id: 'footer', label: 'Footer', description: 'Contact details, social links and text at the bottom of every page.' },
] as const

type Tab = (typeof tabs)[number]['id']

export function AdminSiteContent() {
  const router = useRouter()
  const params = useSearchParams()
  const requested = params.get('tab')
  const tab: Tab = tabs.some((t) => t.id === requested) ? (requested as Tab) : 'photos'

  const [settings, setSettings] = useState<SiteSettings | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    adminRequest<SiteSettings>('/api/v1/admin/site-settings', { cache: 'no-store' })
      .then((data) => setSettings({ ...emptySiteSettings, ...data }))
      .catch((loadError: unknown) =>
        setError(loadError instanceof Error ? loadError.message : 'Site settings could not be loaded.'),
      )
  }, [])

  function update(change: (prev: SiteSettings) => SiteSettings) {
    setSettings((prev) => (prev ? change(prev) : prev))
  }

  return (
    <div className="max-w-5xl p-8">
      <AdminPageHeader
        title="Site Content"
        description="Change the photos, page text and footer on the public website. Changes go live as soon as they are saved."
      />

      <div role="tablist" aria-label="Site sections" className="mb-2 flex flex-wrap gap-1 border-b border-border">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => router.replace(`/admin/site?tab=${t.id}`, { scroll: false })}
            className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
              tab === t.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="mb-6 text-xs text-muted-foreground">{tabs.find((t) => t.id === tab)?.description}</p>

      <AdminFeedback message={error} />

      {tab === 'gallery' ? (
        <HomeGallery />
      ) : !settings ? (
        error ? null : <AdminLoading />
      ) : tab === 'footer' ? (
        <FooterForm settings={settings} onChange={update} />
      ) : tab === 'text' ? (
        <PageTextForm settings={settings} onChange={update} />
      ) : (
        <PageImages settings={settings} onChange={update} />
      )}
    </div>
  )
}
