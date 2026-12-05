import type { Metadata } from 'next'
import { AdminPageEditor } from '@/features/admin/pages/components/page-editor'

export const metadata: Metadata = {
  title: 'Edit Page',
  robots: { index: false, follow: false },
}

export default function AdminPageEditPage() {
  return <AdminPageEditor />
}
