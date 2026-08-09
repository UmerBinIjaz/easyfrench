'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

const COLORS = [
  '#000000','#434343','#666666','#999999','#b7b7b7','#cccccc','#d9d9d9','#efefef','#f3f3f3','#ffffff',
  '#ff0000','#ff9900','#ffff00','#00ff00','#00ffff','#4a86e8','#0000ff','#9900ff','#ff00ff','#980000',
  '#e06666','#f6b26b','#ffd966','#93c47d','#76a5af','#6d9eeb','#8e7cc3','#c27ba0','#cc0000','#e69138',
  '#f1c232','#6aa84f','#45818e','#3c78d8','#674ea7','#a64d79','#a61c00','#b45f06','#bf9000','#38761d',
]

interface ColorPickerProps {
  /** Current active color (used to show indicator on trigger) */
  value: string
  /** Called with the chosen hex color, or '' to clear */
  onChange: (color: string) => void
  /** Label for screen readers / tooltip */
  label?: string
  /** Show "No color" button */
  showNoColor?: boolean
  /** Custom trigger button content */
  children: React.ReactNode
  /** class added to the wrapper */
  className?: string
}

export default function ColorPicker({
  value,
  onChange,
  label = 'Color',
  showNoColor = false,
  children,
  className = '',
}: ColorPickerProps) {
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
      setCoords({
        top: rect.bottom + window.scrollY,
        left: Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 242)),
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
        // Also check if click is inside the portal popup
        const target = e.target as HTMLElement
        if (target.closest('.rte-color-picker-popup')) return
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const pick = (color: string) => {
    onChange(color)
    setOpen(false)
  }

  return (
    <div className={`rte-color-wrapper ${className}`} ref={ref}>
      <button
        type="button"
        className="rte-btn"
        onClick={() => setOpen((p) => !p)}
        aria-label={label}
        data-tooltip={label}
      >
        {children}
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-color-picker-popup"
          role="dialog"
          aria-label={label}
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
          }}
        >
          <p className="rte-color-section-label">{label}</p>
          <div className="rte-color-grid">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                className="rte-color-swatch"
                style={{ backgroundColor: c }}
                title={c}
                onClick={() => pick(c)}
                aria-label={c}
              />
            ))}
          </div>

          {showNoColor && (
            <button
              type="button"
              className="rte-color-none-btn"
              onClick={() => pick('')}
            >
              <X size={12} />
              No color
            </button>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
