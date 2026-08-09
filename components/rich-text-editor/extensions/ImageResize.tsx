'use client'

import Image from '@tiptap/extension-image'
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react'
import React, { useRef } from 'react'

interface ImageNodeViewProps {
  node: any
  updateAttributes: (attrs: Record<string, unknown>) => void
  selected: boolean
}

const ImageNodeView = ({ node, updateAttributes, selected }: ImageNodeViewProps) => {
  const imgRef = useRef<HTMLImageElement>(null)
  const { src, alt, width, align = 'left' } = node.attrs

  const handleResizeStart = (
    e: React.MouseEvent,
    side: 'right' | 'left' | 'se' | 'sw'
  ) => {
    e.preventDefault()
    e.stopPropagation()

    const startX = e.clientX
    const startWidth =
      imgRef.current?.offsetWidth ?? (typeof width === 'number' ? width : 400)

    const onMouseMove = (ev: MouseEvent) => {
      const delta =
        side === 'left' || side === 'sw'
          ? startX - ev.clientX
          : ev.clientX - startX
      const newWidth = Math.max(50, Math.min(startWidth + delta, 1200))
      updateAttributes({ width: newWidth })
    }

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
    }

    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
  }

  const justify =
    align === 'center'
      ? 'center'
      : align === 'right'
        ? 'flex-end'
        : 'flex-start'

  return (
    <NodeViewWrapper
      className="rte-image-wrapper"
      style={{ display: 'flex', justifyContent: justify }}
      data-drag-handle
    >
      <div
        className={`rte-image-container${selected ? ' rte-image-selected' : ''}`}
        style={{ display: 'inline-block', position: 'relative' }}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt || ''}
          style={{
            width: typeof width === 'number' ? `${width}px` : '100%',
            maxWidth: '100%',
            display: 'block',
            userSelect: 'none',
            borderRadius: 4,
          }}
          draggable={false}
        />
        {selected && (
          <>
            <div
              className="rte-img-handle rte-img-handle-e"
              onMouseDown={(e) => handleResizeStart(e, 'right')}
            />
            <div
              className="rte-img-handle rte-img-handle-w"
              onMouseDown={(e) => handleResizeStart(e, 'left')}
            />
            <div
              className="rte-img-handle rte-img-handle-se"
              onMouseDown={(e) => handleResizeStart(e, 'se')}
            />
            <div
              className="rte-img-handle rte-img-handle-sw"
              onMouseDown={(e) => handleResizeStart(e, 'sw')}
            />
          </>
        )}
      </div>
    </NodeViewWrapper>
  )
}

export const ImageResize = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          const w = el.getAttribute('width')
          return w ? Number(w) : null
        },
        renderHTML: (attrs) =>
          attrs.width ? { width: String(attrs.width) } : {},
      },
      align: {
        default: 'left',
        parseHTML: (el) => el.getAttribute('data-align') || 'left',
        renderHTML: (attrs) => ({ 'data-align': attrs.align }),
      },
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(ImageNodeView)
  },
})
