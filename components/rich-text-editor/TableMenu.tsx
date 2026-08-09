'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'
import {
  Table as TableIcon, ChevronDown,
  Plus, Trash2, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  Merge, Scissors,
} from 'lucide-react'
import type { Editor } from '@tiptap/react'

const COLS = 10
const ROWS = 8

interface Props {
  editor: Editor
}

export default function TableMenu({ editor }: Props) {
  const [open,    setOpen]    = useState(false)
  const [hover,   setHover]   = useState({ col: 0, row: 0 })
  const [coords,  setCoords]  = useState({ top: 0, left: 0 })
  const ref                   = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const updateCoords = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect()
      // Clamp width: grid is ~240px wide, operations menu is ~210px wide
      setCoords({
        top: rect.bottom + window.scrollY,
        left: Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 250)),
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

  const insertTable = useCallback((rows: number, cols: number) => {
    editor.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
    setOpen(false)
  }, [editor])

  const op = useCallback((fn: () => boolean) => {
    fn()
    setOpen(false)
  }, [])

  const inTable = editor.isActive('table')

  return (
    <div className="rte-dropdown" ref={ref}>
      <button
        type="button"
        className={`rte-btn${inTable ? ' active' : ''}`}
        onClick={() => setOpen((p) => !p)}
        data-tooltip="Table"
        aria-label="Table"
      >
        <TableIcon size={15} />
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-dropdown-menu"
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
            minWidth: 0,
            padding: 0,
          }}
        >
          {!inTable ? (
            /* ── INSERT GRID ── */
            <div style={{ padding: '10px 10px 6px' }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#6b7280', marginBottom: 8 }}>
                Insert Table
              </p>
              <div
                className="rte-table-picker-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${COLS}, 20px)`,
                  gridTemplateRows:    `repeat(${ROWS}, 20px)`,
                  gap: 2,
                }}
              >
                {Array.from({ length: ROWS }, (_, r) =>
                  Array.from({ length: COLS }, (_, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`rte-table-picker-cell${r < hover.row && c < hover.col ? ' highlighted' : ''}`}
                      onMouseEnter={() => setHover({ row: r + 1, col: c + 1 })}
                      onMouseLeave={() => setHover({ row: 0, col: 0 })}
                      onClick={() => insertTable(r + 1, c + 1)}
                    />
                  ))
                )}
              </div>
              <div className="rte-table-picker-label">
                {hover.row > 0
                  ? `${hover.row} × ${hover.col}`
                  : 'Hover to select size'}
              </div>
            </div>
          ) : (
            /* ── TABLE OPERATIONS ── */
            <div className="rte-table-ops">
              <div className="rte-table-ops-section">
                <div className="rte-table-ops-title">Rows</div>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().addRowBefore().run())}>
                  <ArrowUp size={13} /> Add row above
                </button>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().addRowAfter().run())}>
                  <ArrowDown size={13} /> Add row below
                </button>
                <button className="rte-table-op-btn danger" onClick={() => op(() => editor.chain().focus().deleteRow().run())}>
                  <Trash2 size={13} /> Delete row
                </button>
              </div>

              <div className="rte-table-ops-section">
                <div className="rte-table-ops-title">Columns</div>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().addColumnBefore().run())}>
                  <ArrowLeft size={13} /> Add column before
                </button>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().addColumnAfter().run())}>
                  <ArrowRight size={13} /> Add column after
                </button>
                <button className="rte-table-op-btn danger" onClick={() => op(() => editor.chain().focus().deleteColumn().run())}>
                  <Trash2 size={13} /> Delete column
                </button>
              </div>

              <div className="rte-table-ops-section">
                <div className="rte-table-ops-title">Cells</div>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().mergeCells().run())}>
                  <Merge size={13} /> Merge cells
                </button>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().splitCell().run())}>
                  <Scissors size={13} /> Split cell
                </button>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().toggleHeaderColumn().run())}>
                  <TableIcon size={13} /> Toggle header column
                </button>
                <button className="rte-table-op-btn" onClick={() => op(() => editor.chain().focus().toggleHeaderRow().run())}>
                  <TableIcon size={13} /> Toggle header row
                </button>
              </div>

              <div className="rte-table-ops-section">
                <button className="rte-table-op-btn danger" onClick={() => op(() => editor.chain().focus().deleteTable().run())}>
                  <Trash2 size={13} /> Delete table
                </button>
              </div>
            </div>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
