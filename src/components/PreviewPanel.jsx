import { useMemo, useRef, useEffect, useState } from 'react'
import { useWorkspaceStore } from '../store/workspaceStore'
import { useStyleStore } from '../store/styleStore'
import { renderMarkdown } from '../utils/markdownRenderer'
import { renderMermaidDiagrams } from '../utils/mermaidRenderer'
import { loadGoogleFont } from '../utils/fontLoader'
import { COLOR_PALETTES } from '../utils/colorPalettes'
import { ArrowUpDown } from 'lucide-react'

export function PreviewPanel() {
  const content = useWorkspaceStore((s) => s.getActiveContent())
  const syncScroll = useWorkspaceStore((s) => s.syncScroll)
  const toggleSyncScroll = useWorkspaceStore((s) => s.toggleSyncScroll)
  const html = useMemo(() => renderMarkdown(content), [content])
  const previewRef = useRef(null)
  const isScrollingRef = useRef(false)
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'))

  // Listen for dark mode class changes on <html>
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'))
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  // Render Mermaid diagrams whenever HTML or theme changes
  useEffect(() => {
    if (previewRef.current) {
      renderMermaidDiagrams(previewRef.current, isDark)
    }
  }, [html, isDark])

  // Sync scroll from preview to editor
  useEffect(() => {
    if (!syncScroll) return

    const handleScroll = (e) => {
      if (isScrollingRef.current) return
      isScrollingRef.current = true

      const scrollPercent = e.target.scrollTop / (e.target.scrollHeight - e.target.clientHeight)
      
      window.dispatchEvent(new CustomEvent('preview-scroll', { 
        detail: { scrollPercent } 
      }))

      setTimeout(() => {
        isScrollingRef.current = false
      }, 50)
    }

    const previewEl = previewRef.current
    if (previewEl) {
      previewEl.addEventListener('scroll', handleScroll)
      return () => previewEl.removeEventListener('scroll', handleScroll)
    }
  }, [syncScroll])

  // Sync scroll from editor to preview
  useEffect(() => {
    if (!syncScroll) return

    const handleEditorScroll = (e) => {
      if (isScrollingRef.current) return
      isScrollingRef.current = true

      const { scrollPercent } = e.detail
      const previewEl = previewRef.current
      if (previewEl) {
        const maxScroll = previewEl.scrollHeight - previewEl.clientHeight
        previewEl.scrollTop = scrollPercent * maxScroll
      }

      setTimeout(() => {
        isScrollingRef.current = false
      }, 50)
    }

    window.addEventListener('editor-scroll', handleEditorScroll)
    return () => window.removeEventListener('editor-scroll', handleEditorScroll)
  }, [syncScroll])

  const selectedFont = useStyleStore((s) => s.selectedFont)
  const activePalette = useStyleStore((s) => s.activePalette)
  const isCustomActive = useStyleStore((s) => s.isCustomActive)
  const customStyles = useStyleStore((s) => s.customStyles)

  // Ensure selected font and custom fonts are loaded
  useEffect(() => {
    loadGoogleFont(selectedFont)
    if (isCustomActive) {
      if (customStyles.bodyFont) loadGoogleFont(customStyles.bodyFont)
      if (customStyles.headingFont) loadGoogleFont(customStyles.headingFont)
      if (customStyles.headingsMode === 'granular') {
        Object.values(customStyles.headings || {}).forEach((h) => {
          if (h?.font) loadGoogleFont(h.font)
        })
      }
    }
  }, [selectedFont, isCustomActive, customStyles])

  // Compute active colors from palette or custom styles
  const currentPalette = useMemo(() => {
    return COLOR_PALETTES.find((p) => p.id === activePalette) || COLOR_PALETTES[0]
  }, [activePalette])

  const dynamicStyles = useMemo(() => {
    const themeKey = isDark ? 'dark' : 'light'
    const colors = currentPalette[themeKey]

    const headingColor = isCustomActive && customStyles.headingColor
      ? customStyles.headingColor
      : colors.heading

    const linkColor = isCustomActive && customStyles.linkColor
      ? customStyles.linkColor
      : colors.link

    const bodyFont = isCustomActive && customStyles.bodyFont
      ? `"${customStyles.bodyFont}", sans-serif`
      : `"${selectedFont}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`

    const headingFont = isCustomActive && customStyles.headingFont
      ? `"${customStyles.headingFont}", sans-serif`
      : bodyFont

    const marginPaddingMap = {
      Normal: '32px 40px',
      Compact: '16px 24px',
      Wide: '48px 64px',
      None: '8px 12px',
    }

    const padding = isCustomActive && customStyles.margins
      ? marginPaddingMap[customStyles.margins] || '32px 40px'
      : '32px 40px'

    const granularHeadingVars = {}
    if (isCustomActive && customStyles.headingsMode === 'granular') {
      ;['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].forEach((lvl) => {
        const cfg = customStyles.headings?.[lvl]
        if (cfg?.font) {
          granularHeadingVars[`--markdown-${lvl}-font`] = `"${cfg.font}", sans-serif`
        }
        if (cfg?.color) {
          granularHeadingVars[`--markdown-${lvl}-color`] = cfg.color
        }
      })
    }

    return {
      fontFamily: bodyFont,
      padding,
      '--markdown-font': bodyFont,
      '--markdown-heading-font': headingFont,
      '--markdown-heading-color': headingColor,
      '--markdown-link-color': linkColor,
      '--markdown-accent-color': colors.accent,
      '--markdown-tip-border': colors.calloutTipBorder,
      '--markdown-tip-bg': colors.calloutTipBg,
      ...granularHeadingVars,
    }
  }, [selectedFont, currentPalette, isDark, isCustomActive, customStyles])

  return (
    <div className="preview-panel">
      <div className="panel-header">
        <span className="panel-label">Preview</span>
        <button
          className={`sync-scroll-btn ${syncScroll ? 'active' : ''}`}
          onClick={toggleSyncScroll}
          title={syncScroll ? "Sync scroll enabled" : "Sync scroll disabled"}
        >
          <ArrowUpDown size={15} />
          <span className="sync-label">Sync Scroll</span>
        </button>
      </div>
      <div
        ref={previewRef}
        className="preview-body markdown-body"
        style={dynamicStyles}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
