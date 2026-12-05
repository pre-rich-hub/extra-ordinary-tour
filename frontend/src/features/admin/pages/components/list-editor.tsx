'use client'

import { useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import type { ListField, ListItem } from '@/features/site/pages'
import {
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import { ItemControls, TextField, moveItem, removeItem, replaceItem } from './editor-parts'
import { ImageField } from './guide-editor'

/**
 * A list of similar items (questions, tiles, principles…), each edited as a
 * small form. Fixed lists keep their number and order, because the page lays
 * them out by position.
 */
export function ListEditor({
  value,
  onChange,
  fields,
  item,
  title,
  fixed,
}: {
  value: ListItem[]
  onChange: (value: ListItem[]) => void
  fields: ListField[]
  item: string
  title: string
  fixed?: boolean
}) {
  const [open, setOpen] = useState<number | null>(null)

  function add() {
    const blank = Object.fromEntries(fields.filter((f) => !f.optional).map((f) => [f.name, '']))
    onChange([...value, blank])
    setOpen(value.length)
  }

  return (
    <div className="space-y-3">
      {fixed && (
        <p className="text-xs text-muted-foreground">
          The page lays these out by position, so their number and order stay the same. Edit each{' '}
          {item} below.
        </p>
      )}
      {value.map((entry, index) => {
        const isOpen = open === index
        const heading = entry[title]?.trim() || `New ${item}`
        return (
          <div key={index} className={adminPanelClass}>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : index)}
                aria-expanded={isOpen}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <ChevronDown
                  size={16}
                  className={`shrink-0 text-muted-foreground transition-transform ${isOpen ? '' : '-rotate-90'}`}
                />
                <span className="w-6 shrink-0 text-xs tabular-nums text-muted-foreground">{index + 1}</span>
                <span className="truncate font-medium text-foreground">{heading}</span>
              </button>
              {!fixed && (
                <ItemControls
                  index={index}
                  count={value.length}
                  noun={item}
                  onMove={(direction) => {
                    onChange(moveItem(value, index, direction))
                    setOpen(isOpen ? index + direction : open)
                  }}
                  onRemove={() => {
                    onChange(removeItem(value, index))
                    setOpen(null)
                  }}
                />
              )}
            </div>
            {isOpen && (
              <div className="mt-5 space-y-4 border-t border-border pt-5">
                {fields.map((field) => (
                  <Field
                    key={field.name}
                    field={field}
                    value={entry[field.name] ?? ''}
                    onChange={(next) => onChange(replaceItem(value, index, { ...entry, [field.name]: next }))}
                  />
                ))}
              </div>
            )}
          </div>
        )
      })}
      {!fixed && (
        <button type="button" onClick={add} className={adminSecondaryButtonClass}>
          <Plus size={14} /> Add {item}
        </button>
      )}
    </div>
  )
}

function Field({
  field,
  value,
  onChange,
}: {
  field: ListField
  value: string
  onChange: (value: string) => void
}) {
  const label = field.optional ? `${field.label} (optional)` : field.label
  if (field.kind === 'image') {
    return (
      <ImageField
        label={label}
        image={value || undefined}
        withAlt={false}
        removable={Boolean(field.optional)}
        onChange={(image) => onChange(image ?? '')}
      />
    )
  }
  if (field.kind === 'long') {
    return (
      <label className="block">
        <span className={adminLabelClass}>{label}</span>
        <textarea
          value={value}
          rows={Math.min(10, Math.max(3, Math.ceil(value.length / 90) + 1))}
          onChange={(e) => onChange(e.target.value)}
          className={`${adminInputClass} leading-relaxed`}
        />
        {field.hint && <span className="mt-1 block text-xs text-muted-foreground">{field.hint}</span>}
      </label>
    )
  }
  return (
    <TextField
      label={label}
      hint={field.hint}
      value={value}
      placeholder={field.kind === 'link' ? '/tours/… or https://…' : undefined}
      onChange={onChange}
    />
  )
}
