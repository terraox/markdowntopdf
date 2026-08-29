import { useState, useEffect, useCallback } from 'react'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  SquareCode,
  Link as LinkIcon,
  Image as ImageIcon,
  Table as TableIcon,
  Minus,
  Sparkles,
  Check,
  Wrench,
  AlertCircle,
} from 'lucide-react'
import { detectMarkdownIssues, fixMarkdown, beautifyMarkdown } from '../utils/markdownFormatter'

export function EditorToolbar({ viewRef, content, onContentChange }) {
  const [issuesData, setIssuesData] = useState({ issueCount: 0, issues: [] })
  const [actionFeedback, setActionFeedback] = useState(null) // 'fixed' | 'beautified'

  // Debounced issue detection when content changes
  useEffect(() => {
    const timer = setTimeout(() => {
      const detected = detectMarkdownIssues(content)
      setIssuesData(detected)
    }, 150)
    return () => clearTimeout(timer)
  }, [content])

  // Helper to execute inline wrapping
  const applyInline = useCallback(
    (prefix, suffix, placeholder = 'text') => {
      const view = viewRef?.current
      if (!view) return
      const { state, dispatch } = view
      const { from, to } = state.selection.main
      const selectedText = state.sliceDoc(from, to)

      if (from !== to) {
        // Toggle off if already wrapped
        if (
          selectedText.startsWith(prefix) &&
          selectedText.endsWith(suffix) &&
          selectedText.length >= prefix.length + suffix.length
        ) {
          const unwrapped = selectedText.slice(prefix.length, selectedText.length - suffix.length)
          dispatch({
            changes: { from, to, insert: unwrapped },
            selection: { anchor: from, head: from + unwrapped.length },
          })
        } else {
          const wrapped = `${prefix}${selectedText}${suffix}`
          dispatch({
            changes: { from, to, insert: wrapped },
            selection: { anchor: from, head: from + wrapped.length },
          })
        }
      } else {
        const insert = `${prefix}${placeholder}${suffix}`
        dispatch({
          changes: { from, to, insert },
          selection: { anchor: from + prefix.length, head: from + prefix.length + placeholder.length },
        })
      }
      view.focus()
    },
    [viewRef]
  )

  // Helper to prefix or toggle line formatting
  const applyLinePrefix = useCallback(
    (prefix, isHeading = false) => {
      const view = viewRef?.current
      if (!view) return
      const { state, dispatch } = view
      const { from, to } = state.selection.main
      const startLine = state.doc.lineAt(from)
      const endLine = state.doc.lineAt(to)
      const changes = []

      for (let l = startLine.number; l <= endLine.number; l++) {
        const line = state.doc.line(l)
        const text = line.text

        if (text.startsWith(prefix)) {
          // Toggle off
          changes.push({ from: line.from, to: line.from + prefix.length, insert: '' })
        } else if (isHeading && /^#{1,6}\s+/.test(text)) {
          // Replace existing heading level
          const match = text.match(/^#{1,6}\s+/)
          changes.push({ from: line.from, to: line.from + match[0].length, insert: prefix })
        } else {
          changes.push({ from: line.from, to: line.from, insert: prefix })
        }
      }

      dispatch({ changes })
      view.focus()
    },
    [viewRef]
  )

  // Helper to insert snippet
  const insertSnippet = useCallback(
    (snippet, cursorOffset) => {
      const view = viewRef?.current
      if (!view) return
      const { state, dispatch } = view
      const { from, to } = state.selection.main
      const offset = cursorOffset ?? snippet.length

      dispatch({
        changes: { from, to, insert: snippet },
        selection: { anchor: from + offset },
      })
      view.focus()
    },
    [viewRef]
  )

  // One-click Fix handler
  const handleFix = useCallback(() => {
    const view = viewRef?.current
    const current = view ? view.state.doc.toString() : content
    const fixed = fixMarkdown(current)

    if (view && current !== fixed) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: fixed },
      })
      view.focus()
    } else if (onContentChange && current !== fixed) {
      onContentChange(fixed)
    }

    setActionFeedback('fixed')
    setTimeout(() => setActionFeedback(null), 1800)
  }, [viewRef, content, onContentChange])

  // One-click Beautify handler
  const handleBeautify = useCallback(() => {
    const view = viewRef?.current
    const current = view ? view.state.doc.toString() : content
    const beautified = beautifyMarkdown(current)

    if (view && current !== beautified) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: beautified },
      })
      view.focus()
    } else if (onContentChange && current !== beautified) {
      onContentChange(beautified)
    }

    setActionFeedback('beautified')
    setTimeout(() => setActionFeedback(null), 1800)
  }, [viewRef, content, onContentChange])

  // Sample 3x3 Markdown Table snippet
  const tableSnippet = `| Column 1 | Column 2 | Column 3 |
| -------- | -------- | -------- |
| Row 1    | Data     | Info     |
| Row 2    | Data     | Info     |
`

  return (
    <div className="editor-toolbar">
      {/* ── Text Inline Formats ── */}
      <div className="toolbar-group">
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('**', '**', 'bold text')}
          title="Bold (Ctrl+B / ⌘B)"
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('*', '*', 'italic text')}
          title="Italic (Ctrl+I / ⌘I)"
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('<u>', '</u>', 'underlined text')}
          title="Underline (<u>...</u>)"
        >
          <UnderlineIcon size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('~~', '~~', 'strikethrough')}
          title="Strikethrough (~~...~~)"
        >
          <Strikethrough size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('`', '`', 'code')}
          title="Inline Code (`...`)"
        >
          <Code size={14} />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* ── Headings ── */}
      <div className="toolbar-group">
        <button
          type="button"
          className="toolbar-btn text-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('# ', true)}
          title="Heading 1 (#)"
        >
          <Heading1 size={15} />
        </button>
        <button
          type="button"
          className="toolbar-btn text-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('## ', true)}
          title="Heading 2 (##)"
        >
          <Heading2 size={15} />
        </button>
        <button
          type="button"
          className="toolbar-btn text-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('### ', true)}
          title="Heading 3 (###)"
        >
          <Heading3 size={15} />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* ── Lists & Blocks ── */}
      <div className="toolbar-group">
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('- ')}
          title="Bullet List (-)"
        >
          <List size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('1. ')}
          title="Numbered List (1.)"
        >
          <ListOrdered size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('- [ ] ')}
          title="Task Checklist (- [ ])"
        >
          <CheckSquare size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyLinePrefix('> ')}
          title="Blockquote (>)"
        >
          <Quote size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insertSnippet('```javascript\n// code here\n```\n', 14)}
          title="Code Block (```)"
        >
          <SquareCode size={14} />
        </button>
      </div>

      <div className="toolbar-divider" />

      {/* ── Inserts ── */}
      <div className="toolbar-group">
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('[', '](https://example.com)', 'link title')}
          title="Insert Link ([text](url))"
        >
          <LinkIcon size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => applyInline('![', '](https://example.com/image.png)', 'alt text')}
          title="Insert Image (![alt](url))"
        >
          <ImageIcon size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insertSnippet(tableSnippet)}
          title="Insert 3x3 Table"
        >
          <TableIcon size={14} />
        </button>
        <button
          type="button"
          className="toolbar-btn"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => insertSnippet('\n---\n\n')}
          title="Horizontal Rule (---)"
        >
          <Minus size={14} />
        </button>
      </div>

      {/* ── Spacer ── */}
      <div className="toolbar-spacer" />

      {/* ── Real-Time Issue Banner / Pill ── */}
      {issuesData.issueCount > 0 && (
        <div
          className="issue-pill-banner"
          title={`${issuesData.issueCount} issue${issuesData.issueCount > 1 ? 's' : ''}: ${issuesData.issues.map((i) => i.message).join(', ')}`}
        >
          <AlertCircle size={13} className="issue-icon" />
          <span className="issue-text">
            {issuesData.issueCount} issue{issuesData.issueCount > 1 ? 's' : ''}
          </span>
          <button
            type="button"
            className="issue-quick-fix-btn"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleFix}
          >
            Fix
          </button>
        </div>
      )}

      {/* ── Smart Utility Actions: Fix & Beautify ── */}
      <div className="toolbar-actions">
        <button
          type="button"
          className={`toolbar-action-btn fix-btn ${actionFeedback === 'fixed' ? 'success' : ''}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleFix}
          title="Auto-repair dangling tags, unclosed syntax, and lists"
        >
          {actionFeedback === 'fixed' ? <Check size={13} /> : <Wrench size={13} />}
          <span>{actionFeedback === 'fixed' ? 'Repaired' : 'Fix'}</span>
        </button>

        <button
          type="button"
          className={`toolbar-action-btn beautify-btn ${actionFeedback === 'beautified' ? 'success' : ''}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleBeautify}
          title="Beautify & align tables, trim blank lines, and clean whitespace"
        >
          {actionFeedback === 'beautified' ? <Check size={13} /> : <Sparkles size={13} />}
          <span>{actionFeedback === 'beautified' ? 'Beautified' : 'Beautify'}</span>
        </button>
      </div>
    </div>
  )
}
