'use client'

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { adminInputClass, adminLabelClass } from '../../components/admin-primitives'

/** Move one item up (-1) or down (+1); out-of-range moves return the list unchanged. */
export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items
  const next = [...items]
  ;[next[index], next[target]] = [next[target], next[index]]
  return next
}

export function replaceItem<T>(items: T[], index: number, value: T): T[] {
  return items.map((item, i) => (i === index ? value : item))
}

export function removeItem<T>(items: T[], index: number): T[] {
  return items.filter((_, i) => i !== index)
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  placeholder,
}: {
  label: string
  hint?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}) {
  return (
    <label className="block">
      <span className={adminLabelClass}>{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={adminInputClass}
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

/**
 * A list of strings edited as one text box. Splitting and joining on the same
 * separator gives back exactly what was typed, so the cursor never jumps;
 * empty entries are dropped when the page is saved.
 */
export function LinesField({
  label,
  hint,
  value,
  onChange,
  separator = '\n',
  rows,
}: {
  label?: string
  hint?: string
  value: string[]
  onChange: (value: string[]) => void
  separator?: string
  rows?: number
}) {
  const text = value.join(separator)
  return (
    <label className="block">
      {label && <span className={adminLabelClass}>{label}</span>}
      <textarea
        value={text}
        rows={rows ?? Math.min(18, Math.max(3, text.split('\n').length + 1))}
        onChange={(e) => onChange(e.target.value.split(separator))}
        className={`${adminInputClass} leading-relaxed`}
      />
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  )
}

export function ItemControls({
  index,
  count,
  noun,
  onMove,
  onRemove,
}: {
  index: number
  count: number
  noun: string
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
}) {
  const button =
    'inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        className={button}
        disabled={index === 0}
        onClick={() => onMove(-1)}
        aria-label={`Move ${noun} up`}
        title="Move up"
      >
        <ArrowUp size={14} />
      </button>
      <button
        type="button"
        className={button}
        disabled={index === count - 1}
        onClick={() => onMove(1)}
        aria-label={`Move ${noun} down`}
        title="Move down"
      >
        <ArrowDown size={14} />
      </button>
      <button
        type="button"
        className={`${button} hover:border-destructive hover:text-destructive`}
        onClick={onRemove}
        aria-label={`Remove ${noun}`}
        title="Remove"
      >
        <Trash2 size={14} />
      </button>
    </div>
  )
}
