'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCopy } from '@/i18n/copy'
import { Reveal } from '@/components/ui/reveal'
import { cn } from '@/lib/utils'

// How many photos the grid shows before "Show all" is needed.
const PREVIEW_COUNT = 6

/**
 * Every photo the admin uploaded for the tour, in the admin's order. The
 * first is also the page header, so it leads the grid as the large tile.
 * Clicking any photo opens it full screen with arrow and swipe navigation.
 */
export function TourGallery({
  images,
  title,
}: {
  images: string[]
  title: string
}) {
  const copy = useCopy()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [showAll, setShowAll] = useState(false)
  const touchStart = useRef<number | null>(null)

  const count = images.length
  const visible = showAll ? images : images.slice(0, PREVIEW_COUNT)

  const show = useCallback(
    (index: number) => setOpen(((index % count) + count) % count),
    [count],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open !== null && !dialog.open) dialog.showModal()
    if (open === null && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    if (open === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') show(open + 1)
      if (event.key === 'ArrowLeft') show(open - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, show])

  return (
    <section className="shell pb-16 sm:pb-20 lg:pb-28" aria-labelledby="tour-gallery-title">
      <Reveal>
        <p className="eyebrow mb-4 text-primary">{copy('Gallery')}</p>
        <h2
          id="tour-gallery-title"
          className="mb-10 max-w-[24ch] text-balance font-serif text-3xl leading-tight text-foreground sm:text-4xl"
        >
          {copy('Photos from this journey')}
        </h2>
      </Reveal>

      <ul className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3">
        {visible.map((src, index) => (
          <li
            key={src}
            className={cn(
              index === 0 && 'col-span-2 row-span-2 md:col-span-2',
            )}
          >
            <button
              type="button"
              onClick={() => show(index)}
              aria-label={copy('View photo {number} of {total}', {
                number: index + 1,
                total: count,
              })}
              className="group relative block aspect-[4/3] h-full w-full overflow-hidden rounded-md bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Image
                src={src}
                alt=""
                fill
                sizes={index === 0 ? '(min-width: 768px) 66vw, 100vw' : '(min-width: 768px) 33vw, 50vw'}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      {count > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="mt-6 text-[12px] font-semibold uppercase tracking-[0.22em] text-primary transition-colors hover:text-accent"
        >
          {showAll ? copy('Show less') : copy('Show all {count} photos', { count })}
        </button>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setOpen(null)}
        onClick={(event) => {
          // A click on the backdrop, not the photo or controls, closes it.
          if (event.target === event.currentTarget) setOpen(null)
        }}
        aria-label={title}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-charcoal/95 p-0 text-background backdrop:bg-charcoal/80"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current
          const end = event.changedTouches[0]?.clientX
          touchStart.current = null
          if (open === null || start === null || end === undefined) return
          if (Math.abs(end - start) > 50) show(open + (end < start ? 1 : -1))
        }}
      >
        {open !== null && (
          <div className="relative flex h-full w-full items-center justify-center" onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(null)
          }}>
            <div className="relative h-[80dvh] w-[92vw] max-w-6xl">
              <Image
                key={images[open]}
                src={images[open]}
                alt=""
                fill
                sizes="92vw"
                className="object-contain"
              />
            </div>

            <p className="absolute left-1/2 top-5 -translate-x-1/2 text-[12px] font-semibold uppercase tracking-[0.22em] text-background/80">
              {open + 1} / {count}
            </p>

            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label={copy('Close gallery')}
              className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-background/10 transition-colors hover:bg-background/25"
            >
              <X className="h-5 w-5" />
            </button>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => show(open - 1)}
                  aria-label={copy('Previous photo')}
                  className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-background/10 transition-colors hover:bg-background/25 sm:left-6"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() => show(open + 1)}
                  aria-label={copy('Next photo')}
                  className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-background/10 transition-colors hover:bg-background/25 sm:right-6"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}
