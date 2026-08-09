'use client'

import React, { useState, useRef, useEffect, KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import type { Editor } from '@tiptap/react'

export const FONT_SIZES = [
  '8px','10px','12px','14px','16px','18px','20px',
  '24px','28px','32px','36px','42px','48px','56px','64px',
]

interface Props {
  editor: Editor
}

export default function FontSizeDropdown({ editor }: Props) {
  const [open, setOpen]         = useState(false)
  const [custom, setCustom]     = useState('')
  const [coords, setCoords]     = useState({ top: 0, left: 0 })
  const ref                     = useRef<HTMLDivElement>(null)
  const inputRef                = useRef<HTMLInputElement>(null)
  const [mounted, setMounted]   = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const updateCoords = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect()
      // Clamp width: menu is ~90px wide
      setCoords({
        top: rect.bottom + window.scrollY,
        left: Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 110)),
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

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50)
  }, [open])

  const current = editor.getAttributes('textStyle').fontSize as string | undefined
  const label   = current ? current.replace('px', '') : '16'

  const applySize = (size: string) => {
    const normalised = size.endsWith('px') ? size : `${size}px`
    editor.chain().focus().setFontSize(normalised).run()
    setOpen(false)
    setCustom('')
  }

  const handleCustomKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const n = parseInt(custom, 10)
      if (!isNaN(n) && n > 0 && n < 200) applySize(`${n}px`)
    }
  }

  return (
    <div className="rte-dropdown" ref={ref} style={{ minWidth: 56 }}>
      <button
        type="button"
        className="rte-dropdown-trigger"
        onClick={() => setOpen((p) => !p)}
        aria-label="Font size"
        data-tooltip="Font Size"
        style={{ minWidth: 54 }}
      >
        {label}
        <ChevronDown size={11} />
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-dropdown-menu"
          role="listbox"
          aria-label="Font size"
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
            minWidth: 90,
          }}
        >
          {/* Custom input */}
          <div style={{ padding: '6px 8px 4px' }}>
            <input
              ref={inputRef}
              className="rte-find-input"
              style={{ width: '100%', height: 28, fontSize: 12 }}
              placeholder="Custom…"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={handleCustomKey}
              type="number"
              min={1}
              max={200}
            />
          </div>

          {FONT_SIZES.map((s) => (
            <button
              key={s}
              className={`rte-dropdown-item${current === s ? ' active' : ''}`}
              onClick={() => applySize(s)}
              role="option"
              aria-selected={current === s}
            >
              {s.replace('px', '')}
            </button>
          ))}
        </div>,
        document.body
      )}
    </div>
  )
}
