'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import type { LegalBlock, LegalDocument } from '@/features/legal/types'
import {
  adminInputClass,
  adminLabelClass,
  adminPanelClass,
  adminSecondaryButtonClass,
} from '../../components/admin-primitives'
import {
  ItemControls,
  LinesField,
  TextField,
  moveItem,
  removeItem,
  replaceItem,
} from './editor-parts'

const blockTypes: { type: LegalBlock['type']; label: string; make: () => LegalBlock }[] = [
  { type: 'paragraph', label: 'Paragraph', make: () => ({ type: 'paragraph', lines: [''] }) },
  { type: 'list', label: 'Bullet list', make: () => ({ type: 'list', items: [''] }) },
  { type: 'subheading', label: 'Subheading', make: () => ({ type: 'subheading', text: '' }) },
  { type: 'note', label: 'Note', make: () => ({ type: 'note', label: '', text: '' }) },
  {
    type: 'table',
    label: 'Table',
    make: () => ({ type: 'table', head: ['Column 1', 'Column 2'], rows: [['', '']] }),
  },
]

const blockName = Object.fromEntries(blockTypes.map((b) => [b.type, b.label])) as Record<
  LegalBlock['type'],
  string
>

/** Terms & Conditions and Privacy Policy: a title, an introduction and numbered sections. */
export function LegalEditor({
  value,
  onChange,
}: {
  value: LegalDocument
  onChange: (value: LegalDocument) => void
}) {
  const sections = value.sections
  return (
    <div className="space-y-6">
      <section className={adminPanelClass}>
        <TextField
          label="Document title"
          hint="Used by search engines; the page header keeps its own title."
          value={value.title}
          onChange={(title) => onChange({ ...value, title })}
        />
        <h3 className="mt-6 font-serif text-lg text-foreground">Introduction</h3>
        <p className="mb-3 text-xs text-muted-foreground">Text shown before the first section.</p>
        <BlockList blocks={value.intro} onChange={(intro) => onChange({ ...value, intro })} />
      </section>

      {sections.map((section, index) => (
        <section key={index} className={adminPanelClass} aria-label={section.heading || 'New section'}>
          <div className="mb-4 flex items-end gap-3">
            <div className="flex-1">
              <TextField
                label={`Section ${index + 1} heading`}
                value={section.heading}
                onChange={(heading) =>
                  onChange({ ...value, sections: replaceItem(sections, index, { ...section, heading }) })
                }
              />
            </div>
            <ItemControls
              index={index}
              count={sections.length}
              noun="section"
              onMove={(direction) => onChange({ ...value, sections: moveItem(sections, index, direction) })}
              onRemove={() => onChange({ ...value, sections: removeItem(sections, index) })}
            />
          </div>
          <BlockList
            blocks={section.content}
            onChange={(content) =>
              onChange({ ...value, sections: replaceItem(sections, index, { ...section, content }) })
            }
          />
        </section>
      ))}

      <button
        type="button"
        className={adminSecondaryButtonClass}
        onClick={() =>
          onChange({
            ...value,
            sections: [...sections, { heading: '', content: [{ type: 'paragraph', lines: [''] }] }],
          })
        }
      >
        <Plus size={14} /> Add section
      </button>
    </div>
  )
}

function BlockList({
  blocks,
  onChange,
}: {
  blocks: LegalBlock[]
  onChange: (blocks: LegalBlock[]) => void
}) {
  return (
    <div className="space-y-4">
      {blocks.map((block, index) => (
        <div key={index} className="rounded-lg border border-border bg-background/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">
              {blockName[block.type]}
            </span>
            <ItemControls
              index={index}
              count={blocks.length}
              noun={blockName[block.type].toLowerCase()}
              onMove={(direction) => onChange(moveItem(blocks, index, direction))}
              onRemove={() => onChange(removeItem(blocks, index))}
            />
          </div>
          <BlockFields block={block} onChange={(next) => onChange(replaceItem(blocks, index, next))} />
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Add:</span>
        {blockTypes.map((b) => (
          <button
            key={b.type}
            type="button"
            onClick={() => onChange([...blocks, b.make()])}
            className="inline-flex items-center gap-1 rounded-md border border-dashed border-border px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-accent hover:text-accent"
          >
            <Plus size={12} /> {b.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function BlockFields({ block, onChange }: { block: LegalBlock; onChange: (block: LegalBlock) => void }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <LinesField
          value={block.lines}
          onChange={(lines) => onChange({ ...block, lines })}
          hint="Each new line starts on its own line on the page."
        />
      )
    case 'list':
      return (
        <LinesField
          value={block.items}
          onChange={(items) => onChange({ ...block, items })}
          hint="One bullet point per line."
        />
      )
    case 'subheading':
      return <TextField label="Text" value={block.text} onChange={(text) => onChange({ ...block, text })} />
    case 'note':
      return (
        <div className="space-y-3">
          <TextField
            label="Label"
            hint="Shown in bold before the text, e.g. “Important”."
            value={block.label}
            onChange={(label) => onChange({ ...block, label })}
          />
          <LinesField
            label="Text"
            value={[block.text]}
            onChange={(lines) => onChange({ ...block, text: lines.join('\n') })}
          />
        </div>
      )
    case 'table':
      return <TableFields block={block} onChange={onChange} />
  }
}

const cellSeparator = ' | '

function tableText(block: Extract<LegalBlock, { type: 'table' }>) {
  return [block.head, ...block.rows].map((row) => row.join(cellSeparator)).join('\n')
}

function parseTable(text: string): Extract<LegalBlock, { type: 'table' }> {
  const [head = '', ...rows] = text.split('\n')
  const cells = (row: string) => row.split('|').map((cell) => cell.trim())
  return { type: 'table', head: cells(head), rows: rows.map(cells) }
}

function TableFields({
  block,
  onChange,
}: {
  block: Extract<LegalBlock, { type: 'table' }>
  onChange: (block: LegalBlock) => void
}) {
  // The box keeps exactly what was typed; the table is rebuilt from it.
  const [text, setText] = useState(() => tableText(block))
  useEffect(() => {
    if (tableText(parseTable(text)) !== tableText(block)) setText(tableText(block))
  }, [block, text])

  return (
    <label className="block">
      <span className={adminLabelClass}>Table</span>
      <textarea
        value={text}
        rows={Math.max(4, text.split('\n').length + 1)}
        onChange={(e) => {
          setText(e.target.value)
          onChange(parseTable(e.target.value))
        }}
        className={`${adminInputClass} font-mono text-xs leading-relaxed`}
      />
      <span className="mt-1 block text-xs text-muted-foreground">
        The first line is the header row. Put each row on its own line and separate the columns
        with a | character.
      </span>
    </label>
  )
}
