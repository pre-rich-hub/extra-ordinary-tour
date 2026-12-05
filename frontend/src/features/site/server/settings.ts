import 'server-only'
import { cache } from 'react'
import { request } from '@/lib/api/client'
import { usableImage } from '@/lib/media/usable-image'
import {
  emptySiteSettings,
  imageSlotDefaults,
  type ImageSlot,
  type PageImage,
  type SiteSettings,
} from '../defaults'

/**
 * What the admin changed on the Site Images & Footer page. Cached with the
 * page and tagged "site" so a save purges it immediately. Any failure keeps
 * the website's built-in photos and footer instead of breaking the page.
 */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const data = await request<SiteSettings>('/api/v1/site-settings', {
      next: { revalidate: 604800, tags: ['site'] },
    })
    return {
      images: data?.images ?? {},
      footer: data?.footer ?? {},
      options: data?.options ?? {},
      text: data?.text ?? {},
    }
  } catch {
    return emptySiteSettings
  }
})

export type { PageImage }

/** The photo for one slot: the admin's if set and usable, else the default. */
export function pageImage(settings: SiteSettings, slot: ImageSlot): PageImage {
  const fallback = imageSlotDefaults[slot]
  const src = usableImage(settings.images[slot], fallback)
  return { src, custom: src !== fallback }
}

export async function getPageImage(slot: ImageSlot): Promise<PageImage> {
  return pageImage(await getSiteSettings(), slot)
}
