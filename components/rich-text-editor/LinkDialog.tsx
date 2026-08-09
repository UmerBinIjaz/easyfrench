'use client'

import React, { useState, useEffect } from 'react'
import { Link as LinkIcon, X } from 'lucide-react'
import type { Editor } from '@tiptap/react'

import { createPortal } from 'react-dom'

interface Props {
  isOpen:  boolean
  onClose: () => void
  editor:  Editor
}

function isValidUrl(url: string): boolean {
  try {
    const u = new URL(url.startsWith('http') ? url : `https://${url}`)
    return !!u.hostname
  } catch {
    return false
  }
}

export default function LinkDialog({ isOpen, onClose, editor }: Props) {
  const [url,    setUrl]    = useState('')
  const [text,   setText]   = useState('')
  const [newTab, setNewTab] = useState(false)
  const [error,  setError]  = useState('')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Pre-fill when editing an existing link
  useEffect(() => {
    if (!isOpen) return
    const attrs = editor.getAttributes('link')
    setUrl(attrs.href ?? '')
    setNewTab(attrs.target === '_blank')
    setError('')

    const { from, to } = editor.state.selection
    if (from !== to) {
      setText(editor.state.doc.textBetween(from, to, ' '))
    } else {
      setText('')
    }
  }, [isOpen, editor])

  const handleSubmit = () => {
    const trimmed = url.trim()
    if (!trimmed) {
      setError('Please enter a URL.')
      return
    }
    const finalUrl = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`
    if (!isValidUrl(finalUrl)) {
      setError('Please enter a valid URL.')
      return
    }

    const chain = editor.chain().focus()

    // If there's no selection but we have link text, insert it
    const { from, to } = editor.state.selection
    if (from === to && text.trim()) {
      chain
        .insertContent(`<a href="${finalUrl}" target="${newTab ? '_blank' : '_self'}">${text}</a>`)
        .run()
    } else {
      chain
        .extendMarkRange('link')
        .setLink({ href: finalUrl, target: newTab ? '_blank' : '_self' })
        .run()
    }

    onClose()
  }

  const handleRemove = () => {
    editor.chain().focus().extendMarkRange('link').unsetLink().run()
    onClose()
  }

  if (!isOpen || !mounted) return null

  return createPortal(
    <div className="rte-dialog-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="rte-dialog" role="dialog" aria-modal aria-label="Insert link">
        <div className="rte-dialog-header">
          <span className="rte-dialog-title">Insert Link</span>
          <button className="rte-dialog-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="rte-dialog-body">
          <div className="rte-form-group">
            <label className="rte-label" htmlFor="rte-link-url">URL *</label>
            <input
              id="rte-link-url"
              className={`rte-input${error ? ' error' : ''}`}
              placeholder="https://example.com"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setError('') }}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus
            />
            {error && <p style={{ fontSize: 12, color: '#ef4444', marginTop: 4 }}>{error}</p>}
          </div>

          <div className="rte-form-group">
            <label className="rte-label" htmlFor="rte-link-text">Link Text</label>
            <input
              id="rte-link-text"
              className="rte-input"
              placeholder="Display text (optional)"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <label className="rte-checkbox-group">
            <input
              type="checkbox"
              checked={newTab}
              onChange={(e) => setNewTab(e.target.checked)}
            />
            Open in new tab
          </label>
        </div>

        <div className="rte-dialog-footer">
          {editor.isActive('link') && (
            <button className="rte-danger-btn" onClick={handleRemove}>
              Remove
            </button>
          )}
          <button className="rte-secondary-btn" onClick={onClose}>Cancel</button>
          <button className="rte-primary-btn" onClick={handleSubmit}>
            <LinkIcon size={14} />
            {editor.isActive('link') ? 'Update' : 'Insert'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
