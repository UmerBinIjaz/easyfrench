'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useEditor, EditorContent, ReactRenderer } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Typography from '@tiptap/extension-typography'
import { Table } from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableCell from '@tiptap/extension-table-cell'
import TableHeader from '@tiptap/extension-table-header'
import TextAlign from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import Color from '@tiptap/extension-color'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import CharacterCount from '@tiptap/extension-character-count'
import Placeholder from '@tiptap/extension-placeholder'
import Subscript from '@tiptap/extension-subscript'
import Superscript from '@tiptap/extension-superscript'
import FontFamily from '@tiptap/extension-font-family'
import tippy from 'tippy.js'

import { FontSize } from './extensions/FontSize'
import { ImageResize } from './extensions/ImageResize'
import { SlashCommand } from './extensions/SlashCommand'
import SlashCommandList, { getSuggestionItems } from './SlashCommandList'

import EditorToolbar from './EditorToolbar'
import BubbleMenu from './BubbleMenu'
import LinkDialog from './LinkDialog'
import ImageDialog from './ImageDialog'
import FindReplace from './FindReplace'
import SpecialCharacters from './SpecialCharacters'

import './editor.css'

export interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  editable?: boolean
  showWordCount?: boolean
  showCharacterCount?: boolean
  enableImages?: boolean
  enableTables?: boolean
  enableFullscreen?: boolean
  enableFindReplace?: boolean
  enableExport?: boolean
  enableSlashCommands?: boolean
  uploadHandler?: (file: File) => Promise<string>
  minHeight?: number
}

const defaultImageUploadHandler = async (file: File): Promise<string> => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })
    const data = await response.json()
    if (response.ok && data.url) {
      return data.url
    }
  } catch (e) {
    console.error('API upload failed, falling back to local base64 preview:', e)
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (err) => reject(err)
    reader.readAsDataURL(file)
  })
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing something...',
  editable = true,
  showWordCount = true,
  showCharacterCount = true,
  enableImages = true,
  enableTables = true,
  enableFullscreen = true,
  enableFindReplace = true,
  enableExport = true,
  enableSlashCommands = true,
  uploadHandler = defaultImageUploadHandler,
  minHeight = 400,
}: RichTextEditorProps) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [zoom, setZoom] = useState(100)

  // Dialog & floating menu controls
  const [linkOpen, setLinkOpen] = useState(false)
  const [imageOpen, setImageOpen] = useState(false)
  const [findOpen, setFindOpen] = useState(false)
  const [specialOpen, setSpecialOpen] = useState(false)

  // Document/editor reference to prevent double render issues in dynamic systems
  const editorRef = useRef<any>(null)

  const slashSuggestion = {
    items: ({ query }: { query: string }) => {
      return getSuggestionItems({
        onOpenImage: () => setImageOpen(true),
        onOpenTable: () => {
          editorRef.current?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        },
      }).filter((item) => item.title.toLowerCase().startsWith(query.toLowerCase()))
    },
    render: () => {
      let component: any
      let popup: any

      return {
        onStart: (props: any) => {
          component = new ReactRenderer(SlashCommandList, {
            props,
            editor: props.editor,
          })

          if (!props.clientRect) return

          popup = tippy('body', {
            getReferenceClientRect: props.clientRect,
            appendTo: () => document.body,
            content: component.element,
            showOnCreate: true,
            interactive: true,
            trigger: 'manual',
            placement: 'bottom-start',
          })
        },
        onUpdate(props: any) {
          component.updateProps(props)
          if (!props.clientRect) return
          popup[0].setProps({
            getReferenceClientRect: props.clientRect,
          })
        },
        onKeyDown(props: any) {
          if (props.event.key === 'Escape') {
            popup[0].destroy()
            return true
          }
          return component.ref?.onKeyDown(props)
        },
        onExit() {
          popup[0].destroy()
          component.destroy()
        },
      }
    },
  }

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: {
          keepMarks: true,
          keepAttributes: false,
        },
        orderedList: {
          keepMarks: true,
          keepAttributes: false,
        },
      }),
      Typography,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      ImageResize.configure({
        HTMLAttributes: {
          class: 'rte-img',
        },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Underline,
      Subscript,
      Superscript,
      FontFamily,
      FontSize,
      CharacterCount,
      Placeholder.configure({
        placeholder,
      }),
      ...(enableSlashCommands
        ? [
            SlashCommand.configure({
              suggestion: slashSuggestion,
            }),
          ]
        : []),
    ],
    content: value,
    editable,
    onUpdate: ({ editor: e }) => {
      onChange(e.getHTML())
    },
  })

  // Sync external content value changes
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value, { emitUpdate: false })
    }
  }, [value, editor])

  // Sync editable prop
  useEffect(() => {
    if (editor) {
      editor.setEditable(editable)
    }
  }, [editable, editor])

  useEffect(() => {
    if (editor) {
      editorRef.current = editor
    }
  }, [editor])

  // Find & Replace Keyboard Shortcut (Ctrl+F)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault()
        if (enableFindReplace) setFindOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [enableFindReplace])

  if (!editor) return null

  // Word/Character counts
  const characterCount = editor.storage.characterCount.characters()
  const wordCount = editor.storage.characterCount.words()
  const paragraphCount = editor.state.doc.childCount

  // Space-stripped character count
  const textContent = editor.getText()
  const charNoSpaces = textContent.replace(/\s/g, '').length

  // Export options
  const exportAsHTML = () => {
    const html = editor.getHTML()
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.html'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportAsText = () => {
    const text = editor.getText()
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'document.txt'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className={`rte-wrapper rounded-xl border border-gray-200 bg-white overflow-hidden ${isFullscreen ? 'rte-fullscreen' : ''}`}>
      {/* TOOLBAR */}
      <EditorToolbar
        editor={editor}
        readOnly={!editable}
        isFullscreen={isFullscreen}
        onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        onOpenLink={() => setLinkOpen(true)}
        onOpenImage={() => setImageOpen(true)}
        onOpenFindReplace={() => setFindOpen(true)}
        onOpenSpecialCharacters={() => setSpecialOpen(true)}
        enableImages={enableImages}
        enableTables={enableTables}
        enableFindReplace={enableFindReplace}
        enableFullscreen={enableFullscreen}
      />

      {/* FLOATING FORMAT BAR (Bubble Menu) */}
      <BubbleMenu editor={editor} onOpenLink={() => setLinkOpen(true)} />

      {/* EDITOR CANVAS */}
      <div className="rte-canvas" style={{ minHeight: isFullscreen ? 'calc(100vh - 84px)' : `${minHeight}px` }}>
        <div
          className="rte-page rte-content"
          style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
        >
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* STATUS BAR */}
      <div className="rte-statusbar">
        <div className="rte-statusbar-left">
          {showWordCount && (
            <span className="rte-stat">
              Words: <span>{wordCount}</span>
            </span>
          )}
          {showCharacterCount && (
            <>
              <span className="rte-stat">
                Characters: <span>{characterCount}</span>
              </span>
              <span className="rte-stat">
                Char (no space): <span>{charNoSpaces}</span>
              </span>
            </>
          )}
          <span className="rte-stat">
            Paragraphs: <span>{paragraphCount}</span>
          </span>
        </div>

        <div className="rte-statusbar-right">
          {enableExport && (
            <div className="flex gap-2">
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-primary-600 bg-gray-100 px-2 py-1 rounded"
                onClick={exportAsHTML}
              >
                Export HTML
              </button>
              <button
                type="button"
                className="text-xs text-gray-500 hover:text-primary-600 bg-gray-100 px-2 py-1 rounded"
                onClick={exportAsText}
              >
                Export Text
              </button>
            </div>
          )}

          {/* Zoom Slider */}
          <div className="rte-zoom-control">
            <span>{zoom}%</span>
            <input
              type="range"
              min="50"
              max="150"
              step="5"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </div>
        </div>
      </div>

      {/* MODALS */}
      <LinkDialog isOpen={linkOpen} onClose={() => setLinkOpen(false)} editor={editor} />
      <ImageDialog
        isOpen={imageOpen}
        onClose={() => setImageOpen(false)}
        editor={editor}
        uploadHandler={uploadHandler}
      />
      <FindReplace isOpen={findOpen} onClose={() => setFindOpen(false)} editor={editor} />
      <SpecialCharacters isOpen={specialOpen} onClose={() => setSpecialOpen(false)} editor={editor} />
    </div>
  )
}
