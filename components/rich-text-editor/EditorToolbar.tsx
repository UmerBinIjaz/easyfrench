'use client'

import React from 'react'
import {
  Undo,
  Redo,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Subscript,
  Superscript,
  Code2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Indent,
  Outdent,
  Link,
  Image as ImageIcon,
  Palette,
  Highlighter,
  Eraser,
  Minus,
  Quote,
  Code,
  Search,
  Maximize2,
  Minimize2,
  Printer,
  Compass,
} from 'lucide-react'
import type { Editor } from '@tiptap/react'

import FontFamilyDropdown from './FontFamilyDropdown'
import FontSizeDropdown from './FontSizeDropdown'
import HeadingDropdown from './HeadingDropdown'
import ColorPicker from './ColorPicker'
import TableMenu from './TableMenu'
import EmojiPicker from './EmojiPicker'

interface Props {
  editor: Editor
  readOnly?: boolean
  isFullscreen: boolean
  onToggleFullscreen: () => void
  onOpenLink: () => void
  onOpenImage: () => void
  onOpenFindReplace: () => void
  onOpenSpecialCharacters: () => void
  enableImages?: boolean
  enableTables?: boolean
  enableFindReplace?: boolean
  enableFullscreen?: boolean
}

export default function EditorToolbar({
  editor,
  readOnly = false,
  isFullscreen,
  onToggleFullscreen,
  onOpenLink,
  onOpenImage,
  onOpenFindReplace,
  onOpenSpecialCharacters,
  enableImages = true,
  enableTables = true,
  enableFindReplace = true,
  enableFullscreen = true,
}: Props) {
  if (!editor) return null

  const handleClearFormatting = () => {
    editor.chain().focus().clearNodes().unsetAllMarks().run()
  }

  const setTextColor = (color: string) => {
    if (color) {
      editor.chain().focus().setColor(color).run()
    } else {
      editor.chain().focus().unsetColor().run()
    }
  }

  const setHighlightColor = (color: string) => {
    if (color) {
      editor.chain().focus().setHighlight({ color }).run()
    } else {
      editor.chain().focus().unsetHighlight().run()
    }
  }

  return (
    <div className="rte-toolbar" role="toolbar" aria-label="Editor toolbar">
      {/* Group: History */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={readOnly || !editor.can().undo()}
          data-tooltip="Undo (Ctrl+Z)"
          aria-label="Undo"
        >
          <Undo size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={readOnly || !editor.can().redo()}
          data-tooltip="Redo (Ctrl+Shift+Z)"
          aria-label="Redo"
        >
          <Redo size={15} />
        </button>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Structure & Fonts */}
      <div className="rte-toolbar-group">
        <HeadingDropdown editor={editor} />
        <FontFamilyDropdown editor={editor} />
        <FontSizeDropdown editor={editor} />
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Basic formatting */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className={`rte-btn${editor.isActive('bold') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={readOnly}
          data-tooltip="Bold (Ctrl+B)"
          aria-label="Bold"
        >
          <Bold size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('italic') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={readOnly}
          data-tooltip="Italic (Ctrl+I)"
          aria-label="Italic"
        >
          <Italic size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('underline') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={readOnly}
          data-tooltip="Underline (Ctrl+U)"
          aria-label="Underline"
        >
          <Underline size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('strike') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={readOnly}
          data-tooltip="Strikethrough"
          aria-label="Strikethrough"
        >
          <Strikethrough size={15} />
        </button>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Sub/Super/Inline Code */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className={`rte-btn${editor.isActive('subscript') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          disabled={readOnly}
          data-tooltip="Subscript"
          aria-label="Subscript"
        >
          <Subscript size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('superscript') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          disabled={readOnly}
          data-tooltip="Superscript"
          aria-label="Superscript"
        >
          <Superscript size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('code') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={readOnly}
          data-tooltip="Inline Code"
          aria-label="Inline code"
        >
          <Code2 size={15} />
        </button>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Colors */}
      <div className="rte-toolbar-group">
        <ColorPicker
          value={editor.getAttributes('textStyle').color || ''}
          onChange={setTextColor}
          label="Text Color"
          showNoColor
        >
          <Palette size={15} />
        </ColorPicker>

        <ColorPicker
          value={editor.getAttributes('highlight').color || ''}
          onChange={setHighlightColor}
          label="Highlight Color"
          showNoColor
        >
          <Highlighter size={15} />
        </ColorPicker>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Alignments */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className={`rte-btn${editor.isActive({ textAlign: 'left' }) ? ' active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          disabled={readOnly}
          data-tooltip="Align Left"
          aria-label="Align left"
        >
          <AlignLeft size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive({ textAlign: 'center' }) ? ' active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          disabled={readOnly}
          data-tooltip="Align Center"
          aria-label="Align center"
        >
          <AlignCenter size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive({ textAlign: 'right' }) ? ' active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          disabled={readOnly}
          data-tooltip="Align Right"
          aria-label="Align right"
        >
          <AlignRight size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive({ textAlign: 'justify' }) ? ' active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          disabled={readOnly}
          data-tooltip="Justify"
          aria-label="Justify"
        >
          <AlignJustify size={15} />
        </button>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Lists & Indents */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className={`rte-btn${editor.isActive('bulletList') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={readOnly}
          data-tooltip="Bullet List (Ctrl+Shift+8)"
          aria-label="Bullet list"
        >
          <List size={15} />
        </button>
        <button
          type="button"
          className={`rte-btn${editor.isActive('orderedList') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={readOnly}
          data-tooltip="Numbered List (Ctrl+Shift+7)"
          aria-label="Numbered list"
        >
          <ListOrdered size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().sinkListItem('listItem').run()}
          disabled={readOnly || !editor.can().sinkListItem('listItem')}
          data-tooltip="Increase Indent"
          aria-label="Increase indent"
        >
          <Indent size={15} />
        </button>
        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().liftListItem('listItem').run()}
          disabled={readOnly || !editor.can().liftListItem('listItem')}
          data-tooltip="Decrease Indent"
          aria-label="Decrease indent"
        >
          <Outdent size={15} />
        </button>
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Insert Elements */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className={`rte-btn${editor.isActive('link') ? ' active' : ''}`}
          onClick={onOpenLink}
          disabled={readOnly}
          data-tooltip="Insert Link (Ctrl+K)"
          aria-label="Insert link"
        >
          <Link size={15} />
        </button>

        {enableImages && (
          <button
            type="button"
            className="rte-btn"
            onClick={onOpenImage}
            disabled={readOnly}
            data-tooltip="Insert Image"
            aria-label="Insert image"
          >
            <ImageIcon size={15} />
          </button>
        )}

        {enableTables && <TableMenu editor={editor} />}

        <button
          type="button"
          className="rte-btn"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          disabled={readOnly}
          data-tooltip="Horizontal Rule"
          aria-label="Horizontal rule"
        >
          <Minus size={15} />
        </button>

        <button
          type="button"
          className={`rte-btn${editor.isActive('blockquote') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          disabled={readOnly}
          data-tooltip="Blockquote"
          aria-label="Blockquote"
        >
          <Quote size={15} />
        </button>

        <button
          type="button"
          className={`rte-btn${editor.isActive('codeBlock') ? ' active' : ''}`}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          disabled={readOnly}
          data-tooltip="Code Block"
          aria-label="Code block"
        >
          <Code size={15} />
        </button>

        <button
          type="button"
          className="rte-btn"
          onClick={onOpenSpecialCharacters}
          disabled={readOnly}
          data-tooltip="Special Characters"
          aria-label="Special characters"
        >
          <Compass size={15} />
        </button>

        <EmojiPicker editor={editor} />
      </div>

      <div className="rte-toolbar-divider" />

      {/* Group: Actions */}
      <div className="rte-toolbar-group">
        <button
          type="button"
          className="rte-btn"
          onClick={handleClearFormatting}
          disabled={readOnly}
          data-tooltip="Clear Formatting"
          aria-label="Clear formatting"
        >
          <Eraser size={15} />
        </button>

        {enableFindReplace && (
          <button
            type="button"
            className="rte-btn"
            onClick={onOpenFindReplace}
            data-tooltip="Find & Replace (Ctrl+F)"
            aria-label="Find and replace"
          >
            <Search size={15} />
          </button>
        )}

        <button
          type="button"
          className="rte-btn"
          onClick={() => window.print()}
          data-tooltip="Print Document"
          aria-label="Print"
        >
          <Printer size={15} />
        </button>

        {enableFullscreen && (
          <button
            type="button"
            className="rte-btn"
            onClick={onToggleFullscreen}
            data-tooltip="Fullscreen"
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        )}
      </div>
    </div>
  )
}
