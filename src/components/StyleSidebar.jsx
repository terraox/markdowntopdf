import { useMemo, useState } from 'react'
import { CURATED_FONTS } from '../utils/fontLoader'
import { useStyleStore } from '../store/styleStore'
import { useWorkspaceStore } from '../store/workspaceStore'
import { FontCard } from './FontCard'
import { ColorPalettePicker } from './ColorPalettePicker'
import { Type, Palette, Download, Sliders, ChevronRight, Check } from 'lucide-react'
import {
  buildPdfHtml,
  generatePdfBlob,
  downloadBlob,
  mdNameToPdf,
  getPdfGenerationOptions,
} from '../utils/exportUtils'

export function StyleSidebar({ onOpenFineTune }) {
  const {
    selectedFont,
    setSelectedFont,
    fontCategory,
    setFontCategory,
    activePalette,
    setActivePalette,
    isCustomActive,
    customStyles,
  } = useStyleStore()

  const { getActiveContent, activeFile, isExporting, setIsExporting } = useWorkspaceStore()
  const [downloadSuccess, setDownloadSuccess] = useState(false)

  // Filter fonts by category tab
  const filteredFonts = useMemo(() => {
    if (fontCategory === 'all') return CURATED_FONTS
    return CURATED_FONTS.filter((f) => f.category === fontCategory)
  }, [fontCategory])

  // One-click PDF download from style sidebar
  const handleQuickDownload = async () => {
    if (isExporting) return
    setIsExporting(true)
    try {
      const isDark = document.documentElement.classList.contains('dark')
      const theme = isDark ? 'dark' : 'light'
      const content = getActiveContent()
      const fileName = activeFile ?? 'document.md'
      const title = fileName.replace(/\.mdx?$/, '')

      const html = buildPdfHtml(content, theme, title)
      const blob = await generatePdfBlob(html, getPdfGenerationOptions(theme))
      downloadBlob(blob, mdNameToPdf(fileName))

      setDownloadSuccess(true)
      setTimeout(() => setDownloadSuccess(false), 2000)
    } catch (err) {
      alert(`Export failed: ${err.message}\n\nMake sure the PDF server is running:\ncd server && node server.js`)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <aside className="style-sidebar">
      {/* ── Top Header / Fine-Tune Card ── */}
      <div className="style-sidebar-section fine-tune-section">
        <button
          type="button"
          className={`fine-tune-card ${isCustomActive ? 'custom-active' : ''}`}
          onClick={onOpenFineTune}
        >
          <div className="fine-tune-card-content">
            <div className="fine-tune-header-row">
              <span className="fine-tune-title">
                <Sliders size={14} className="fine-tune-icon" />
                Fine-tune styles
              </span>
              {isCustomActive && <span className="custom-pill-badge">CUSTOM</span>}
            </div>
            <span className="fine-tune-subtitle">Body, headings & link colours</span>
          </div>
          <ChevronRight size={16} className="fine-tune-chevron" />
        </button>
      </div>

      <div className="sidebar-scroll-container">
        {/* ── Active Custom Breakdown (When Custom Active) ── */}
        {isCustomActive && (
          <div className="style-sidebar-section custom-summary-section">
            <div className="section-header">
              <span className="section-title">Active Overrides</span>
              <span className="custom-pill-badge">CUSTOM</span>
            </div>
            <div className="custom-summary-card">
              <div className="summary-row">
                <span className="summary-label">Body:</span>
                <span className="summary-val">{customStyles.bodyFont || selectedFont}</span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Headings:</span>
                <span className="summary-val">
                  {customStyles.headingsMode === 'granular'
                    ? 'Each level'
                    : customStyles.headingFont || selectedFont}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-label">Layout:</span>
                <span className="summary-val">
                  {customStyles.paperSize} • {customStyles.orientation} ({customStyles.margins})
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── Typography Section ── */}
        <div className="style-sidebar-section">
          <div className="section-header">
            <div className="section-title">
              <Type size={14} />
              <span>Typography</span>
            </div>
            <span className="section-badge">{filteredFonts.length}</span>
          </div>

          {/* Category Filter Tabs */}
          <div className="font-category-tabs">
            {[
              { id: 'all', label: 'All' },
              { id: 'sans', label: 'Sans' },
              { id: 'serif', label: 'Serif' },
              { id: 'mono', label: 'Mono' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`category-tab ${fontCategory === tab.id ? 'active' : ''}`}
                onClick={() => setFontCategory(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Font Cards List */}
          <div className="font-cards-list">
            {filteredFonts.map((font) => (
              <FontCard
                key={font.id}
                font={font}
                isSelected={selectedFont.toLowerCase() === font.name.toLowerCase()}
                onSelect={setSelectedFont}
              />
            ))}
          </div>
        </div>

        {/* ── Color Themes Section ── */}
        <div className="style-sidebar-section">
          <div className="section-header">
            <div className="section-title">
              <Palette size={14} />
              <span>Color Themes</span>
            </div>
          </div>
          <ColorPalettePicker
            activePaletteId={activePalette}
            onSelectPalette={setActivePalette}
          />
        </div>
      </div>

      {/* ── Persistent Sticky Download PDF Button ── */}
      <div className="style-sidebar-footer">
        <button
          type="button"
          className={`sidebar-download-btn ${downloadSuccess ? 'success' : ''}`}
          onClick={handleQuickDownload}
          disabled={isExporting}
        >
          {downloadSuccess ? (
            <>
              <Check size={16} />
              <span>Downloaded!</span>
            </>
          ) : isExporting ? (
            <span>Generating PDF…</span>
          ) : (
            <>
              <Download size={16} />
              <span>Download PDF</span>
            </>
          )}
        </button>
      </div>
    </aside>
  )
}
