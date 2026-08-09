'use client'

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { Image as ImageIcon, Upload, Link, X } from 'lucide-react'
import type { Editor } from '@tiptap/react'
import { createPortal } from 'react-dom'

interface Props {
  isOpen:        boolean
  onClose:       () => void
  editor:        Editor
  uploadHandler: (file: File) => Promise<string>
}

type Tab = 'upload' | 'url'

const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
const MAX_SIZE = 10 * 1024 * 1024 // 10 MB

export default function ImageDialog({ isOpen, onClose, editor, uploadHandler }: Props) {
  const [tab,       setTab]       = useState<Tab>('upload')
  const [url,       setUrl]       = useState('')
  const [alt,       setAlt]       = useState('')
  const [dragging,  setDragging]  = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error,     setError]     = useState('')
  const fileRef                   = useRef<HTMLInputElement>(null)
  const [mounted,   setMounted]   = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const reset = () => {
    setUrl(''); setAlt(''); setError(''); setDragging(false); setUploading(false)
  }

  const close = () => { reset(); onClose() }

  const insertImage = (src: string) => {
    editor.chain().focus().setImage({ src, alt }).run()
    close()
  }

  const handleFile = useCallback(async (file: File) => {
    if (!ALLOWED.includes(file.type)) {
      setError('Unsupported file type. Use JPG, PNG, GIF, WebP, or SVG.')
      return
    }
    if (file.size > MAX_SIZE) {
      setError('File too large (max 10 MB).')
      return
    }
    setError('')
    setUploading(true)
    try {
      const src = await uploadHandler(file)
      insertImage(src)
    } catch (err) {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }, [uploadHandler, alt]) // eslint-disable-line react-hooks/exhaustive-deps

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }, [handleFile])

  const handleUrlInsert = () => {
    const trimmed = url.trim()
    if (!trimmed) { setError('Please enter an image URL.'); return }
    insertImage(trimmed)
  }

  if (!isOpen || !mounted) return null

  return createPortal(
    <div className="rte-dialog-overlay" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="rte-dialog" role="dialog" aria-modal aria-label="Insert image">
        <div className="rte-dialog-header">
          <span className="rte-dialog-title">Insert Image</span>
          <button className="rte-dialog-close" onClick={close} aria-label="Close"><X size={16} /></button>
        </div>

        <div className="rte-dialog-body">
          {/* Tabs */}
          <div className="rte-tabs">
            <button className={`rte-tab${tab === 'upload' ? ' active' : ''}`} onClick={() => { setTab('upload'); setError('') }}>
              <Upload size={13} style={{ marginRight: 4 }} />Upload
            </button>
            <button className={`rte-tab${tab === 'url' ? ' active' : ''}`} onClick={() => { setTab('url'); setError('') }}>
              <Link size={13} style={{ marginRight: 4 }} />From URL
            </button>
          </div>

          {/* Alt text – shared */}
          <div className="rte-form-group">
            <label className="rte-label" htmlFor="rte-img-alt">Alt Text</label>
            <input
              id="rte-img-alt"
              className="rte-input"
              placeholder="Describe the image…"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
            />
          </div>

          {/* Upload Tab */}
          {tab === 'upload' && (
            <>
              <div
                className={`rte-drop-zone${dragging ? ' dragging' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
              >
                <div className="rte-drop-zone-icon">
                  <ImageIcon size={40} strokeWidth={1.2} />
                </div>
                <div className="rte-drop-zone-text">
                  {uploading ? 'Uploading…' : 'Click or drag & drop an image here'}
                </div>
                <div className="rte-drop-zone-sub">JPG, PNG, GIF, WebP, SVG — max 10 MB</div>
              </div>

              <input
                ref={fileRef}
                type="file"
                accept={ALLOWED.join(',')}
                style={{ display: 'none' }}
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
            </>
          )}

          {/* URL Tab */}
          {tab === 'url' && (
            <div className="rte-form-group">
              <label className="rte-label" htmlFor="rte-img-url">Image URL</label>
              <input
                id="rte-img-url"
                className={`rte-input${error ? ' error' : ''}`}
                placeholder="https://example.com/image.png"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setError('') }}
                onKeyDown={(e) => e.key === 'Enter' && handleUrlInsert()}
                autoFocus
              />
            </div>
          )}

          {error && <p style={{ fontSize: 12, color: '#ef4444', marginTop: 8 }}>{error}</p>}
        </div>

        <div className="rte-dialog-footer">
          <button className="rte-secondary-btn" onClick={close}>Cancel</button>
          {tab === 'url' && (
            <button className="rte-primary-btn" onClick={handleUrlInsert} disabled={uploading}>
              <ImageIcon size={14} />
              Insert
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}
