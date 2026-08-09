'use client'

import React, { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Smile } from 'lucide-react'
import type { Editor } from '@tiptap/react'

interface Props {
  editor: Editor
}

const EMOJIS = {
  Recent: ['😀', '😂', '🔥', '👍', '🎉', '❤️', '✨', '🚀', '🤔', '👀', '💯', '👏', '✔️', '❌', '💡', '🌟'],
  Smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷'],
  Gestures: ['👍', '👎', '👊', '✊', '🤛', '🤜', '🤞', '✌️', '🤟', '🤘', '👌', '🤏', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️', '🖖', '👋', '🤙', '💪', '🦾', '🖕', '✍️', '🙏', '🤝', '👏', '🙌', '👐', '🤲', '💅', '🤳', '👂', '🦻', '👃', '🧠', '🦿', '🦾'],
  Hearts: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟'],
  Objects: ['💡', '🔦', '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🖲️', '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸', '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠', '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '💵', '🪙', '✉️', '📦', '✏️', '✒️', '📎', '🔑', '🔒'],
}

type CatKey = keyof typeof EMOJIS

export default function EmojiPicker({ editor }: Props) {
  const [open, setOpen]         = useState(false)
  const [search, setSearch]     = useState('')
  const [activeCat, setActiveCat] = useState<CatKey>('Recent')
  const [coords, setCoords]     = useState({ top: 0, left: 0 })
  const ref                     = useRef<HTMLDivElement>(null)
  const [mounted, setMounted]   = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const updateCoords = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect()
      // Clamp width: emoji popup is 284px wide
      setCoords({
        top: rect.bottom + window.scrollY,
        left: Math.max(10, Math.min(rect.left + window.scrollX, window.innerWidth - 300)),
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
        if (target.closest('.rte-emoji-popup')) return
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const insertEmoji = (emoji: string) => {
    editor.chain().focus().insertContent(emoji).run()
    setOpen(false)
    setSearch('')
  }

  // Filter emojis based on search
  const allFiltered: string[] = []
  if (search.trim()) {
    Object.values(EMOJIS).forEach((list) => {
      list.forEach((emoji) => {
        if (!allFiltered.includes(emoji)) {
          allFiltered.push(emoji)
        }
      })
    })
  }

  return (
    <div className="rte-emoji-wrapper" ref={ref}>
      <button
        type="button"
        className="rte-btn"
        onClick={() => setOpen((p) => !p)}
        aria-label="Insert emoji"
        data-tooltip="Emoji"
      >
        <Smile size={16} />
      </button>

      {open && mounted && createPortal(
        <div
          className="rte-emoji-popup"
          role="dialog"
          aria-label="Emoji picker"
          style={{
            position: 'absolute',
            top: coords.top + 4,
            left: coords.left,
          }}
        >
          {/* Search input */}
          <input
            className="rte-emoji-search"
            placeholder="Search emoji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
          />

          {search.trim() ? (
            /* Search results */
            <div className="rte-emoji-grid">
              {allFiltered.slice(0, 32).map((emoji, idx) => (
                <button
                  key={`filtered-${idx}`}
                  type="button"
                  className="rte-emoji-item"
                  onClick={() => insertEmoji(emoji)}
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <>
              {/* Category tabs */}
              <div className="rte-emoji-cats">
                {(Object.keys(EMOJIS) as CatKey[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`rte-emoji-cat-btn${activeCat === cat ? ' active' : ''}`}
                    onClick={() => setActiveCat(cat)}
                  >
                    {cat === 'Recent' ? '🕒' : cat === 'Smileys' ? '😀' : cat === 'Gestures' ? '👍' : cat === 'Hearts' ? '❤️' : '💡'}
                  </button>
                ))}
              </div>

              {/* Emoji grid */}
              <div className="rte-emoji-grid">
                {EMOJIS[activeCat].map((emoji, idx) => (
                  <button
                    key={`${activeCat}-${idx}`}
                    type="button"
                    className="rte-emoji-item"
                    onClick={() => insertEmoji(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>,
        document.body
      )}
    </div>
  )
}
