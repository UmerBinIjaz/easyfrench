'use client'

import React from 'react'
import { BubbleMenu as TiptapBubbleMenu } from '@tiptap/react/menus'
import {
  Bold,
  Italic,
  Underline,
  Palette,
  Highlighter,
  Link as LinkIcon,
} from 'lucide-react'
import type { Editor } from '@tiptap/react'
import ColorPicker from './ColorPicker'

interface Props {
  editor: Editor
  onOpenLink: () => void
}

export default function BubbleMenu({ editor, onOpenLink }: Props) {
  // Check if bubble menu should be shown
  const shouldShow = ({ editor: e, state, from, to }: any) => {
    // Only show when there is a selection with text
    const { empty } = state.selection
    if (empty) return false
    // Don't show in code blocks
    if (e.isActive('codeBlock')) return false
    return true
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
    <TiptapBubbleMenu
      editor={editor}
      shouldShow={shouldShow}
      className="rte-bubble-menu"
    >
      <button
        type="button"
        className={`rte-bubble-btn${editor.isActive('bold') ? ' active' : ''}`}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <Bold size={14} />
      </button>

      <button
        type="button"
        className={`rte-bubble-btn${editor.isActive('italic') ? ' active' : ''}`}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <Italic size={14} />
      </button>

      <button
        type="button"
        className={`rte-bubble-btn${editor.isActive('underline') ? ' active' : ''}`}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        title="Underline"
      >
        <Underline size={14} />
      </button>

      <div className="rte-bubble-divider" />

      {/* Color Picker inside Bubble Menu */}
      <ColorPicker
        value={editor.getAttributes('textStyle').color || ''}
        onChange={setTextColor}
        label="Text Color"
        showNoColor
      >
        <Palette size={14} />
      </ColorPicker>

      {/* Highlight Picker inside Bubble Menu */}
      <ColorPicker
        value={editor.getAttributes('highlight').color || ''}
        onChange={setHighlightColor}
        label="Highlight Color"
        showNoColor
      >
        <Highlighter size={14} />
      </ColorPicker>

      <div className="rte-bubble-divider" />

      <button
        type="button"
        className={`rte-bubble-btn${editor.isActive('link') ? ' active' : ''}`}
        onClick={onOpenLink}
        title="Insert Link"
      >
        <LinkIcon size={14} />
      </button>
    </TiptapBubbleMenu>
  )
}
