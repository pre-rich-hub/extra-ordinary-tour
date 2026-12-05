import { useCopy } from '@/i18n/copy'
import { Link } from '@/i18n/navigation'
import { Faq } from '@/components/ui/faq'
import type { FaqItem as FaqItemData } from '../data/faq'

const link = 'text-primary underline underline-offset-4 hover:text-accent'

/** A link after an answer: a page on this site, or an outside address. */
function AnswerLink({ label, href }: { label: string; href: string }) {
  return href.startsWith('/') ? (
    <Link href={href} className={link}>
      {label}
    </Link>
  ) : (
    <a href={href} className={link} rel="noopener" target="_blank">
      {label}
    </a>
  )
}

export function ContactFaq({
  items,
  text,
}: {
  items: FaqItemData[]
  /** Already translated, or the admin's own text. */
  text: { eyebrow: string; title: string }
}) {
  const copy = useCopy()

  return (
    <Faq
      eyebrow={text.eyebrow}
      title={text.title}
      items={items.map((item) => {
        const answer = copy(item.answer)
        if (!item.linkLabel || !item.linkHref) return { question: copy(item.question), answer }
        // An answer that stops mid-sentence ("…service is") ends after the link.
        const open = !/[.!?:)]$/.test(answer.trim())
        return {
          question: copy(item.question),
          answer: (
            <>
              {answer}{' '}
              <AnswerLink label={copy(item.linkLabel)} href={item.linkHref} />
              {open && '.'}
            </>
          ),
        }
      })}
    />
  )
}
