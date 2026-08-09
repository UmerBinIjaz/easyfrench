'use client'

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
} from 'react'
import {
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Image,
  Table,
  Minus,
  AlertCircle,
} from 'lucide-react'

export interface SuggestionItem {
  title: string
  description: string
  icon: React.ReactNode
  command: (params: { editor: any; range: any }) => void
}

export const getSuggestionItems = ({
  onOpenImage,
  onOpenTable,
}: {
  onOpenImage: () => void
  onOpenTable: () => void
}): SuggestionItem[] => [
  {
    title: 'Heading 1',
    description: 'Big section heading',
    icon: <Heading1 size={16} />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode('heading', { level: 1 })
        .run()
    },
  },
  {
    title: 'Heading 2',
    description: 'Medium section heading',
    icon: <Heading2 size={16} />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode('heading', { level: 2 })
        .run()
    },
  },
  {
    title: 'Heading 3',
    description: 'Small section heading',
    icon: <Heading3 size={16} />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .setNode('heading', { level: 3 })
        .run()
    },
  },
  {
    title: 'Bullet List',
    description: 'Simple bulleted list',
    icon: <List size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBulletList().run()
    },
  },
  {
    title: 'Numbered List',
    description: 'Sequential ordered list',
    icon: <ListOrdered size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleOrderedList().run()
    },
  },
  {
    title: 'Quote',
    description: 'Blockquote/citation text',
    icon: <Quote size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleBlockquote().run()
    },
  },
  {
    title: 'Code Block',
    description: 'Code snippet with styling',
    icon: <Code size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
    },
  },
  {
    title: 'Divider',
    description: 'Insert a horizontal line',
    icon: <Minus size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).setHorizontalRule().run()
    },
  },
  {
    title: 'Image',
    description: 'Upload or insert an image link',
    icon: <Image size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run()
      onOpenImage()
    },
  },
  {
    title: 'Table',
    description: 'Insert a standard grid table',
    icon: <Table size={16} />,
    command: ({ editor, range }) => {
      editor.chain().focus().deleteRange(range).run()
      onOpenTable()
    },
  },
  {
    title: 'Callout',
    description: 'Highlighted notice box',
    icon: <AlertCircle size={16} />,
    command: ({ editor, range }) => {
      editor
        .chain()
        .focus()
        .deleteRange(range)
        .toggleBlockquote()
        .run()
    },
  },
]

interface SlashCommandListProps {
  items: SuggestionItem[]
  command: (item: SuggestionItem) => void
}

const SlashCommandList = forwardRef((props: SlashCommandListProps, ref) => {
  const [selectedIndex, setSelectedIndex] = useState(0)

  const selectItem = (index: number) => {
    const item = props.items[index]
    if (item) {
      props.command(item)
    }
  }

  const upHandler = () => {
    setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length)
  }

  const downHandler = () => {
    setSelectedIndex((selectedIndex + 1) % props.items.length)
  }

  const enterHandler = () => {
    selectItem(selectedIndex)
  }

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }: { event: KeyboardEvent }) => {
      if (event.key === 'ArrowUp') {
        upHandler()
        return true
      }
      if (event.key === 'ArrowDown') {
        downHandler()
        return true
      }
      if (event.key === 'Enter') {
        enterHandler()
        return true
      }
      return false
    },
  }))

  useEffect(() => {
    setSelectedIndex(0)
  }, [props.items])

  return (
    <div className="rte-slash-menu select-none">
      {props.items.length ? (
        props.items.map((item, index) => (
          <button
            key={item.title}
            className={`rte-slash-item ${index === selectedIndex ? 'rte-slash-selected' : ''}`}
            onClick={() => selectItem(index)}
          >
            <div className="rte-slash-icon">{item.icon}</div>
            <div className="rte-slash-info">
              <div className="rte-slash-title">{item.title}</div>
              <div className="rte-slash-desc">{item.description}</div>
            </div>
          </button>
        ))
      ) : (
        <div style={{ padding: '8px 12px', fontSize: 13, color: '#9ca3af' }}>
          No results
        </div>
      )}
    </div>
  )
})

SlashCommandList.displayName = 'SlashCommandList'

export default SlashCommandList
