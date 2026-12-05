import type { Metadata } from 'next'
import { AdminPagesList } from '@/features/admin/pages/components/pages-list'

export const metadata: Metadata = {
  title: 'Pages',
  robots: { index: false, follow: false },
}

export default function AdminPagesPage() {
  return <AdminPagesList />
}
