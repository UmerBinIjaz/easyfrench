'use client'

import React from 'react'
import dynamic from 'next/dynamic'

const RichTextEditor = dynamic(
  () => import('../rich-text-editor/RichTextEditor'),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-40 text-sm text-gray-400 border border-gray-200 rounded-xl bg-gray-50">
        Loading editor...
      </div>
    ),
  }
)

type WordEditorProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  minHeight?: number
  readOnly?: boolean
}

export default function WordEditor({
  value,
  onChange,
  placeholder,
  minHeight,
  readOnly = false,
}: WordEditorProps) {
  return (
    <RichTextEditor
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      minHeight={minHeight}
      editable={!readOnly}
    />
  )
}
