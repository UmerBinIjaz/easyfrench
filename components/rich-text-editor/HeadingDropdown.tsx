'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import type { Editor } from '@tiptap/react'

type Level = 1 | 2 | 3 | 4 | 5 | 6

const HEADINGS: { value: 0 | Level; label: string; style: React.CSSProperties }[] = [
  { value: 0, label: 'Paragraph', style: { fontSize: 14 } },
  { value: 1, label: 'Heading 1', style: { fontSize: 22, fontWeight: 700 } },
  { value: 2, label: 'Heading 2', style: { fontSize: 18, fontWeight: 700 } },
  { value: 3, label: 'Heading 3', style: { fontSize: 15, fontWeight: 600 } },
  { value: 4, label: 'Heading 4', style: { fontSize: 14, fontWeight: 600 } },
  { value: 5, label: 'Heading 5', style: { fontSize: 13, fontWeight: 600 } },
  { value: 6, label: 'Heading 6', style: { fontSize: 12, fontWeight: 600, color: '#718096' } },
]

interface Props {
  editor: Editor
}

export default function HeadingDropdown({ editor }: Props) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const ref             = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const updateCoords = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect()
      // Clamp width: menu is ~160px wide
      setCoords({
        top: rect.bottom + window.scrollY,
        left: Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 180)),
      })
    }
  }

  useEffect(() => {
    if (open) {
      updateCoords()
      window.addEventListener('resize', updateCoords)
      window.addEventListener('scroll', updateCoords, true)
    }
    return () => {
      window.removeEventListener('resize', updateCoords)
      window.removeEventListener('scroll', updateCoords, true)
    }
  }, [open])

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement
        if (target.closest('.rte-dropdown-menu')) return
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const activeLevel = HEADINGS.find(
    (h) => h.value !== 0 && editor.isActive('heading', { level: h.value })
  )
  const label = activeLevel?.label ?? 'Paragraph'

  const apply = (value: 0 | Level) => {
    if (value === 0) {
      editor.chain().focus().setParagraph().run()
    } else {
      editor.chain().focus().toggleHeading({ level: value }).run()
    }
    setOpen(false)
  }

  const isActive = (value: 0 | Level) =>
    value === 0
      ? !editor.isActive('heading')
      : editor.isActive('heading', { level: value })

  return (
    <div className="rte-dropdown" ref={ref}>
      <button
        type="button"
        className="rte-dropdown-trigger"
        onClick={() => setOpen((p) => !p)}
        aria-label="Heading / Paragraph"
        data-tooltip="Heading"
        style={{ minWidth: 112 }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 90 }}>{label}</span>
        <ChevronDown size={12} />
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-dropdown-menu"
          role="listbox"
          aria-label="Heading"
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
            minWidth: 160,
          }}
        >
          {HEADINGS.map((h) => (
            <button
              key={h.value}
              className={`rte-dropdown-item${isActive(h.value) ? ' active' : ''}`}
              onClick={() => apply(h.value)}
              style={h.style}
              role="option"
              aria-selected={isActive(h.value)}
            >
              {h.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  )
}
