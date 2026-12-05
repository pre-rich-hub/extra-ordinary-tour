import 'server-only'
import { cache } from 'react'
import { request } from '@/lib/api/client'
import { pageOriginals, samePage, type PageContent, type PageKey } from '../pages'
import { getWhyUs } from '@/features/about/data/localized'
import type { AppLocale } from '@/i18n/routing'

/**
 * The admin's saved version of a content page, or null while the page shows
 * its original text. Cached with the page and tagged "pages" so a save purges
 * it immediately. Any failure keeps the original instead of breaking the page.
 *
 * A saved version identical to the original also returns null, so the
 * translated pages keep their translations until the English text changes.
 * Once it changes, every language shows the new English text until the
 * translations are updated.
 */
export const getEditedPage = cache(
  async <K extends PageKey>(key: K): Promise<PageContent[K] | null> => {
    try {
      const page = await request<PageContent[K] | null>(`/api/v1/pages/${key}`, {
        next: { revalidate: 604800, tags: ['pages'] },
      })
      if (!page || samePage(page, pageOriginals[key])) return null
      return page
    } catch {
      return null
    }
  },
)

/** The reasons to travel with us: the admin's version, or the translated original. */
export async function getWhyUsData(locale: AppLocale) {
  return (await getEditedPage('homeWhyUs')) ?? getWhyUs(locale)
}

/** The first four reasons, as the promises on the Tours and Contact pages. */
export async function getPromisesData(locale: AppLocale) {
  return (await getWhyUsData(locale)).slice(0, 4).map(({ title, text }) => ({ title, text }))
}
