'use client'

import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  KeyboardEvent,
} from 'react'
import { X, ChevronUp, ChevronDown, Replace } from 'lucide-react'
import type { Editor } from '@tiptap/react'
import { createPortal } from 'react-dom'

interface Match { from: number; to: number }

interface Props {
  isOpen:  boolean
  onClose: () => void
  editor:  Editor
}

function findMatches(editor: Editor, query: string, caseSensitive: boolean): Match[] {
  if (!query) return []
  const results: Match[] = []
  const term = caseSensitive ? query : query.toLowerCase()

  editor.state.doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return
    const text = caseSensitive ? node.text : node.text.toLowerCase()
    let idx = 0
    while (true) {
      const found = text.indexOf(term, idx)
      if (found === -1) break
      results.push({ from: pos + found, to: pos + found + term.length })
      idx = found + 1
    }
  })

  return results
}

export default function FindReplace({ isOpen, onClose, editor }: Props) {
  const [query,         setQuery]         = useState('')
  const [replacement,   setReplacement]   = useState('')
  const [caseSensitive, setCaseSensitive] = useState(false)
  const [matches,       setMatches]       = useState<Match[]>([])
  const [currentIdx,    setCurrentIdx]    = useState(0)
  const searchRef                         = useRef<HTMLInputElement>(null)
  const [mounted,       setMounted]       = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Recalculate matches when query / case changes
  useEffect(() => {
    if (!isOpen) return
    const found = findMatches(editor, query, caseSensitive)
    setMatches(found)
    setCurrentIdx(0)
    if (found.length > 0) {
      editor.commands.setTextSelection({ from: found[0].from, to: found[0].to })
    }
  }, [query, caseSensitive, isOpen, editor])

  // Auto-focus
  useEffect(() => {
    if (isOpen) setTimeout(() => searchRef.current?.focus(), 60)
  }, [isOpen])

  const goTo = useCallback((idx: number) => {
    if (!matches.length) return
    const clamped = (idx + matches.length) % matches.length
    setCurrentIdx(clamped)
    const m = matches[clamped]
    editor.commands.setTextSelection({ from: m.from, to: m.to })
    // Scroll into view
    const view = editor.view
    const domPos = view.domAtPos(m.from)
    ;(domPos.node as Element).closest?.('[data-scroll-container], .rte-canvas')?.scrollIntoView?.({ block: 'nearest' })
  }, [matches, editor])

  const replaceOne = useCallback(() => {
    if (!matches.length) return
    const m = matches[currentIdx]
    editor
      .chain()
      .setTextSelection({ from: m.from, to: m.to })
      .insertContent(replacement)
      .run()
    // Re-search after change
    const found = findMatches(editor, query, caseSensitive)
    setMatches(found)
    const next = Math.min(currentIdx, found.length - 1)
    setCurrentIdx(Math.max(0, next))
    if (found.length > 0) goTo(Math.max(0, next))
  }, [matches, currentIdx, replacement, query, caseSensitive, editor, goTo])

  const replaceAll = useCallback(() => {
    if (!matches.length) return
    // Replace from end to start to preserve positions
    const sorted = [...matches].sort((a, b) => b.from - a.from)
    const chain  = editor.chain()
    for (const m of sorted) {
      chain.setTextSelection({ from: m.from, to: m.to }).insertContent(replacement)
    }
    chain.run()
    setMatches([])
    setCurrentIdx(0)
  }, [matches, replacement, editor])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      if (e.shiftKey) goTo(currentIdx - 1)
      else            goTo(currentIdx + 1)
    }
    if (e.key === 'Escape') onClose()
  }

  if (!isOpen || !mounted) return null

  return createPortal(
    <div className="rte-find-panel" role="dialog" aria-label="Find and replace">
      {/* Header */}
      <div className="rte-find-panel-header">
        <span className="rte-find-panel-title">Find &amp; Replace</span>
        <button className="rte-dialog-close" onClick={onClose} aria-label="Close">
          <X size={15} />
        </button>
      </div>

      {/* Search row */}
      <div className="rte-find-row">
        <input
          ref={searchRef}
          className="rte-find-input"
          placeholder="Find…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Search text"
        />
        <span className="rte-find-count">
          {matches.length > 0 ? `${currentIdx + 1}/${matches.length}` : query ? '0/0' : ''}
        </span>
        <button
          className="rte-find-nav"
          onClick={() => goTo(currentIdx - 1)}
          disabled={matches.length === 0}
          aria-label="Previous match"
          title="Previous (Shift+Enter)"
        >
          <ChevronUp size={14} />
        </button>
        <button
          className="rte-find-nav"
          onClick={() => goTo(currentIdx + 1)}
          disabled={matches.length === 0}
          aria-label="Next match"
          title="Next (Enter)"
        >
          <ChevronDown size={14} />
        </button>
      </div>

      {/* Replace row */}
      <div className="rte-find-row">
        <input
          className="rte-find-input"
          placeholder="Replace with…"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
          aria-label="Replacement text"
        />
      </div>

      {/* Options */}
      <div className="rte-find-options">
        <label className="rte-find-option">
          <input
            type="checkbox"
            checked={caseSensitive}
            onChange={(e) => setCaseSensitive(e.target.checked)}
          />
          Case-sensitive
        </label>
      </div>

      {/* Actions */}
      <div className="rte-find-replace-actions">
        <button
          className="rte-find-replace-btn"
          onClick={replaceOne}
          disabled={matches.length === 0}
        >
          Replace
        </button>
        <button
          className="rte-find-replace-btn"
          onClick={replaceAll}
          disabled={matches.length === 0}
        >
          Replace All
        </button>
      </div>
    </div>,
    document.body
  )
}
