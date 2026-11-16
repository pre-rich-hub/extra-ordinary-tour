import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminLoading } from '@/features/admin/components/admin-primitives'
import { AdminSiteContent } from '@/features/admin/site/components/site-content'

export const metadata: Metadata = {
  title: 'Site Images & Footer',
  robots: { index: false, follow: false },
}

export default function AdminSitePage() {
  // The tab lives in the query string, which needs a Suspense boundary.
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminSiteContent />
    </Suspense>
  )
}
