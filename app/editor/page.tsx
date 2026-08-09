'use client'

import React, { useState } from 'react'
import RichTextEditor from '@/components/rich-text-editor/RichTextEditor'

const INITIAL_CONTENT = `
  <h1>Professional Document Editor</h1>
  <p>Welcome to your new modern rich text editor! This component is designed to feel like Microsoft Word and Google Docs, combined with the block control style of modern workspace tools like Notion.</p>
  
  <h2>Key Features Demo</h2>
  <ul>
    <li><strong>Fully Configurable:</strong> Configure toolbars, image uploaders, tables, and fullscreen options with React props.</li>
    <li><strong>Inline Formatting:</strong> Support for <em>italic</em>, <u>underline</u>, <s>strikethrough</s>, and custom <span style="font-size: 20px">font sizes</span> or text colors.</li>
    <li><strong>Notion-style commands:</strong> Try typing <code>/</code> on a new line to see the quick insert block menu.</li>
  </ul>

  <blockquote>"This editor provides a distraction-free writing environment that keeps users focused on their ideas."</blockquote>

  <h2>Table Demonstration</h2>
  <table>
    <thead>
      <tr>
        <th>Feature</th>
        <th>Status</th>
        <th>Priority</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Rich Editing</td>
        <td>Fully Implemented</td>
        <td>High</td>
      </tr>
      <tr>
        <td>Table Editing</td>
        <td>Fully Implemented</td>
        <td>High</td>
      </tr>
      <tr>
        <td>Image Resize</td>
        <td>Fully Implemented</td>
        <td>Medium</td>
      </tr>
    </tbody>
  </table>

  <h2>Code and Technical Notes</h2>
  <pre><code>// Standard Next.js component usage
&lt;RichTextEditor
  value={content}
  onChange={setContent}
  placeholder="Start writing..."
/&gt;</code></pre>
`

export default function EditorDemoPage() {
  const [content, setContent] = useState(INITIAL_CONTENT)
  const [savedContent, setSavedContent] = useState('')

  const handleSave = () => {
    setSavedContent(content)
    alert('Document saved successfully! Check the HTML state at the bottom of the page.')
  }

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all content?')) {
      setContent('<p></p>')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-gray-200 pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Document Editor</h1>
            <p className="mt-2 text-sm text-gray-500">
              Interactive sandbox demonstrating the Microsoft Word-style Next.js rich text editor.
            </p>
          </div>
          
          <div className="mt-4 md:mt-0 flex items-center gap-3">
            <button
              onClick={handleClear}
              className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none"
            >
              Clear
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none"
            >
              Save Document
            </button>
          </div>
        </div>

        {/* Editor wrapper */}
        <div className="bg-white shadow-lg rounded-xl overflow-hidden">
          <RichTextEditor
            value={content}
            onChange={setContent}
            placeholder="Start writing something beautiful..."
            minHeight={500}
            showWordCount={true}
            showCharacterCount={true}
            enableImages={true}
            enableTables={true}
            enableFullscreen={true}
            enableFindReplace={true}
            enableExport={true}
            enableSlashCommands={true}
          />
        </div>

        {/* Live Preview/State debug boxes */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Live HTML Output</h3>
            <div className="bg-gray-50 p-4 rounded-md overflow-x-auto text-xs font-mono max-h-60 text-gray-700">
              {content}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Last Saved Output</h3>
            <div className="bg-gray-50 p-4 rounded-md overflow-x-auto text-xs font-mono max-h-60 text-gray-700">
              {savedContent || 'Click "Save Document" to capture editor state.'}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
