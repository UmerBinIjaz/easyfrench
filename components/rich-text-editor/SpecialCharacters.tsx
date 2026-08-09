'use client'

import React, { useState, useEffect } from 'react'
import { X, Type } from 'lucide-react'
import type { Editor } from '@tiptap/react'
import { createPortal } from 'react-dom'

interface Props {
  isOpen: boolean
  onClose: () => void
  editor: Editor
}

const CATEGORIES = {
  Math: ['±', '÷', '×', '=', '≠', '≤', '≥', '√', '∞', '∫', '∑', 'π', '∂', '∆', '≈', '¬', '∧', '∨', '∩', '∪', '⊂', '⊃', '⊆', '⊇', '∈', '∉', '∅', '∇', '∗', '∝'],
  Currency: ['$', '€', '£', '¥', '¢', '₿', '₩', '₹', '¤', '₪', '₫', '₭', '₮', '₯', '₰', '₱', '₲', '₳', '₵'],
  Arrows: ['←', '↑', '→', '↓', '↔', '↕', '↖', '↗', '↘', '↙', '↚', '↛', '↜', '↝', '↞', '↟', '↠', '↡', '↢', '↣', '↤', '↥', '↦', '↧', '↨', '↩', '↪', '↫', '↬', '↭'],
  Greek: ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'ο', 'π', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω', 'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ', 'Ι', 'Κ', 'Λ', 'Μ', 'Ν', 'Ξ', 'Ο', 'Π', 'Ρ', 'Σ', 'Τ', 'Υ', 'Φ', 'Χ', 'Ψ', 'Ω'],
  Copyrights: ['©', '®', '™', '℠', '℗', '℔', '℟', '℞', '℣', '℥', '℧', '℩', 'K', 'Å', 'ℬ', 'ℰ', 'ℯ', 'ℱ', 'ℊ', 'ℋ', 'ℌ', 'ℍ', 'ℎ', 'ℏ', 'ℐ', 'ℑ', 'ℒ', 'ℓ', '℔', '№'],
  Symbols: ['•', '★', '☎', '✉', '⚙', '⚡', '⚠', '♻', '⚓', '✈', '✌', '✍', '⚽', '🀄', '♦', '♣', '♠', '♥', '♦', '♢', '♣', '♧', '♠', '♤', '♥', '♡', '♩', '♪', '♫', '♬'],
}

type CatKey = keyof typeof CATEGORIES

export default function SpecialCharacters({ isOpen, onClose, editor }: Props) {
  const [activeCat, setActiveCat] = useState<CatKey>('Math')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const insertChar = (char: string) => {
    editor.chain().focus().insertContent(char).run()
    onClose()
  }

  if (!isOpen || !mounted) return null

  return createPortal(
    <div className="rte-dialog-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rte-dialog" style={{ maxWidth: 440 }} role="dialog" aria-modal aria-label="Special characters">
        <div className="rte-dialog-header">
          <span className="rte-dialog-title">Special Characters</span>
          <button className="rte-dialog-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="rte-dialog-body">
          {/* Category Tabs */}
          <div className="rte-tabs" style={{ flexWrap: 'wrap', gap: 4 }}>
            {(Object.keys(CATEGORIES) as CatKey[]).map((cat) => (
              <button
                key={cat}
                className={`rte-tab${activeCat === cat ? ' active' : ''}`}
                onClick={() => setActiveCat(cat)}
                style={{ padding: '6px 12px', fontSize: 13 }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid of Characters */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 6,
              maxHeight: 220,
              overflowY: 'auto',
              padding: 2,
            }}
          >
            {CATEGORIES[activeCat].map((char) => (
              <button
                key={char}
                className="rte-emoji-item"
                style={{ fontSize: 18, width: '100%', height: 42 }}
                onClick={() => insertChar(char)}
                title={char}
              >
                {char}
              </button>
            ))}
          </div>
        </div>

        <div className="rte-dialog-footer">
          <button className="rte-secondary-btn" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
