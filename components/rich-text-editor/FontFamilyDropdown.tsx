'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import type { Editor } from '@tiptap/react'

export const FONT_FAMILIES = [
  { value: 'Arial',           label: 'Arial',           style: 'Arial, sans-serif' },
  { value: 'Helvetica',       label: 'Helvetica',       style: 'Helvetica, sans-serif' },
  { value: 'Times New Roman', label: 'Times New Roman', style: '"Times New Roman", serif' },
  { value: 'Georgia',         label: 'Georgia',         style: 'Georgia, serif' },
  { value: 'Verdana',         label: 'Verdana',         style: 'Verdana, sans-serif' },
  { value: 'Tahoma',          label: 'Tahoma',          style: 'Tahoma, sans-serif' },
  { value: 'Courier New',     label: 'Courier New',     style: '"Courier New", monospace' },
  { value: 'Inter',           label: 'Inter',           style: '"Inter", sans-serif' },
  { value: 'Roboto',          label: 'Roboto',          style: '"Roboto", sans-serif' },
  { value: 'Poppins',         label: 'Poppins',         style: '"Poppins", sans-serif' },
  { value: 'Montserrat',      label: 'Montserrat',      style: '"Montserrat", sans-serif' },
]

interface Props {
  editor: Editor
}

export default function FontFamilyDropdown({ editor }: Props) {
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState({ top: 0, left: 0 })
  const ref = useRef<HTMLDivElement>(null)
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

  const current = editor.getAttributes('textStyle').fontFamily as string | undefined
  const label = FONT_FAMILIES.find((f) => f.value === current)?.label ?? 'Font'

  const setFont = (value: string) => {
    if (value) {
      editor.chain().focus().setFontFamily(value).run()
    } else {
      editor.chain().focus().unsetFontFamily().run()
    }
    setOpen(false)
  }

  return (
    <div className="rte-dropdown" ref={ref}>
      <button
        type="button"
        className="rte-dropdown-trigger"
        onClick={() => setOpen((p) => !p)}
        aria-label="Font family"
        style={{ minWidth: 120, fontFamily: current || undefined }}
        data-tooltip="Font Family"
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 96 }}>{label}</span>
        <ChevronDown size={12} />
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-dropdown-menu"
          role="listbox"
          aria-label="Font family"
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
          }}
        >
          <button
            className={`rte-dropdown-item${!current ? ' active' : ''}`}
            onClick={() => setFont('')}
            role="option"
            aria-selected={!current}
          >
            Default
          </button>

          {FONT_FAMILIES.map((f) => (
            <button
              key={f.value}
              className={`rte-dropdown-item${current === f.value ? ' active' : ''}`}
              onClick={() => setFont(f.value)}
              style={{ fontFamily: f.style }}
              role="option"
              aria-selected={current === f.value}
            >
              {f.label}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  )
}
