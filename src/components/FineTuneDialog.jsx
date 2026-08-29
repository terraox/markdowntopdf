import { useMemo } from 'react'
import { useStyleStore } from '../store/styleStore'
import { FontSelectDropdown } from './FontSelectDropdown'
import { ColorPickerPopover } from './ColorPickerPopover'
import { X, RotateCcw, Check, Sliders, FileText } from 'lucide-react'

export function FineTuneDialog({ isOpen, onClose }) {
  const {
    customStyles,
    setCustomStyles,
    resetToDefaults,
    isCustomActive,
    selectedFont,
    getActivePaletteDetails,
  } = useStyleStore()

  const defaultPalette = getActivePaletteDetails()
  const defaultHeadingColor = defaultPalette.light.heading
  const defaultLinkColor = defaultPalette.light.link

  // Handlers for individual fields
  const handleUpdate = (field, val) => {
    setCustomStyles({ [field]: val })
  }

  const handleHeadingUpdate = (level, key, val) => {
    setCustomStyles({
      headings: {
        ...customStyles.headings,
        [level]: {
          ...customStyles.headings[level],
          [key]: val,
        },
      },
    })
  }

  // Compute mini-preview sheet styles
  const previewStyles = useMemo(() => {
    const isLandscape = customStyles.orientation === 'Landscape'
    const marginMap = {
      Normal: '20px',
      Compact: '10px',
      Wide: '28px',
      None: '4px',
    }
    const padding = marginMap[customStyles.margins] || '20px'

    const bodyFont = customStyles.bodyFont || selectedFont || 'Inter'
    const bodyColor = customStyles.bodyColor || '#1e293b'
    const linkColor = customStyles.linkColor || defaultLinkColor

    return {
      bodyFont,
      bodyColor,
      linkColor,
      padding,
      isLandscape,
    }
  }, [customStyles, selectedFont, defaultLinkColor])

  if (!isOpen) return null

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="fine-tune-dialog" onClick={(e) => e.stopPropagation()}>
        {/* ── Dialog Header ── */}
        <div className="fine-tune-dialog-header">
          <div className="dialog-header-left">
            <div className="dialog-title-row">
              <Sliders size={18} className="dialog-header-icon" />
              <h2 className="dialog-title">Fine-tune styles</h2>
              {isCustomActive && <span className="custom-pill-badge">CUSTOM</span>}
            </div>
            <p className="dialog-subtitle">
              Customise fonts, colours, and page layout. Changes apply live.
            </p>
          </div>
          <div className="dialog-header-actions">
            <button
              type="button"
              className="dialog-reset-btn"
              onClick={resetToDefaults}
              title="Reset all fine-tuned styles to default"
            >
              <RotateCcw size={13} />
              <span>Reset to defaults</span>
            </button>
            <button type="button" className="dialog-done-btn" onClick={onClose}>
              <Check size={14} />
              <span>Done</span>
            </button>
            <button type="button" className="dialog-close-btn" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* ── Dialog Body: 2 Columns ── */}
        <div className="fine-tune-dialog-body">
          {/* ── Left Column: Controls ── */}
          <div className="fine-tune-controls-pane">
            {/* Body Text Section */}
            <div className="control-group-box">
              <h3 className="control-group-title">Body Text</h3>
              <div className="control-row">
                <div className="control-label-col">
                  <span className="control-label">Typeface</span>
                  <span className="control-sublabel">Body & general prose</span>
                </div>
                <div className="control-action-col">
                  <FontSelectDropdown
                    value={customStyles.bodyFont || selectedFont}
                    onChange={(font) => handleUpdate('bodyFont', font)}
                  />
                </div>
              </div>
              <div className="control-row">
                <div className="control-label-col">
                  <span className="control-label">Text Colour</span>
                  <span className="control-sublabel">Standard paragraph color</span>
                </div>
                <div className="control-action-col">
                  <ColorPickerPopover
                    value={customStyles.bodyColor}
                    defaultValue="#1e293b"
                    onChange={(color) => handleUpdate('bodyColor', color)}
                    label="Body Colour"
                  />
                </div>
              </div>
            </div>

            {/* Links Section */}
            <div className="control-group-box">
              <h3 className="control-group-title">Hyperlinks</h3>
              <div className="control-row">
                <div className="control-label-col">
                  <span className="control-label">Link Accent</span>
                  <span className="control-sublabel">Color of URLs and links</span>
                </div>
                <div className="control-action-col">
                  <ColorPickerPopover
                    value={customStyles.linkColor}
                    defaultValue={defaultLinkColor}
                    onChange={(color) => handleUpdate('linkColor', color)}
                    label="Link Colour"
                  />
                </div>
              </div>
            </div>

            {/* Headings Section */}
            <div className="control-group-box">
              <div className="control-group-header-row">
                <h3 className="control-group-title">Headings</h3>
                <div className="mode-pill-toggle">
                  <button
                    type="button"
                    className={`mode-pill-btn ${customStyles.headingsMode === 'unified' ? 'active' : ''}`}
                    onClick={() => handleUpdate('headingsMode', 'unified')}
                  >
                    All the same
                  </button>
                  <button
                    type="button"
                    className={`mode-pill-btn ${customStyles.headingsMode === 'granular' ? 'active' : ''}`}
                    onClick={() => handleUpdate('headingsMode', 'granular')}
                  >
                    Each level
                  </button>
                </div>
              </div>

              {customStyles.headingsMode === 'unified' ? (
                <>
                  <div className="control-row">
                    <div className="control-label-col">
                      <span className="control-label">Heading Font</span>
                      <span className="control-sublabel">Applied to H1 through H6</span>
                    </div>
                    <div className="control-action-col">
                      <FontSelectDropdown
                        value={customStyles.headingFont || selectedFont}
                        onChange={(font) => handleUpdate('headingFont', font)}
                      />
                    </div>
                  </div>
                  <div className="control-row">
                    <div className="control-label-col">
                      <span className="control-label">Heading Colour</span>
                      <span className="control-sublabel">Color for all heading levels</span>
                    </div>
                    <div className="control-action-col">
                      <ColorPickerPopover
                        value={customStyles.headingColor}
                        defaultValue={defaultHeadingColor}
                        onChange={(color) => handleUpdate('headingColor', color)}
                        label="Heading Colour"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="granular-headings-list">
                  {['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((level) => {
                    const headingCfg = customStyles.headings[level] || { font: selectedFont, color: '' }
                    return (
                      <div key={level} className="granular-heading-row">
                        <span className="heading-tag-badge">{level.toUpperCase()}</span>
                        <div className="granular-font-select">
                          <FontSelectDropdown
                            value={headingCfg.font || selectedFont}
                            onChange={(font) => handleHeadingUpdate(level, 'font', font)}
                          />
                        </div>
                        <ColorPickerPopover
                          value={headingCfg.color}
                          defaultValue={defaultHeadingColor}
                          onChange={(color) => handleHeadingUpdate(level, 'color', color)}
                          label={`${level.toUpperCase()} Colour`}
                        />
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Page Layout Section */}
            <div className="control-group-box">
              <h3 className="control-group-title">Page Layout & Margins</h3>
              <div className="layout-controls-grid">
                <div className="layout-field">
                  <label className="layout-field-label">Paper size</label>
                  <select
                    className="layout-select"
                    value={customStyles.paperSize}
                    onChange={(e) => handleUpdate('paperSize', e.target.value)}
                  >
                    <option value="A4">A4</option>
                    <option value="Letter">Letter</option>
                    <option value="Legal">Legal</option>
                    <option value="A3">A3</option>
                    <option value="A5">A5</option>
                  </select>
                </div>

                <div className="layout-field">
                  <label className="layout-field-label">Margins</label>
                  <select
                    className="layout-select"
                    value={customStyles.margins}
                    onChange={(e) => handleUpdate('margins', e.target.value)}
                  >
                    <option value="Normal">Normal (20mm)</option>
                    <option value="Compact">Compact (10mm)</option>
                    <option value="Wide">Wide (30mm)</option>
                    <option value="None">None (0mm)</option>
                  </select>
                </div>

                <div className="layout-field">
                  <label className="layout-field-label">Orientation</label>
                  <select
                    className="layout-select"
                    value={customStyles.orientation}
                    onChange={(e) => handleUpdate('orientation', e.target.value)}
                  >
                    <option value="Portrait">Portrait</option>
                    <option value="Landscape">Landscape</option>
                  </select>
                </div>

                <div className="layout-field checkbox-field">
                  <label className="checkbox-field-label">
                    <input
                      type="checkbox"
                      checked={customStyles.pageNumbers}
                      onChange={(e) => handleUpdate('pageNumbers', e.target.checked)}
                      className="layout-checkbox"
                    />
                    <span>Page numbers</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* ── Right Column: Live Mini-Preview ── */}
          <div className="fine-tune-preview-pane">
            <div className="mini-preview-header">
              <span className="mini-preview-title">Live Mini-Preview</span>
              <span className="mini-preview-specs">
                {customStyles.paperSize} • {customStyles.orientation} • {customStyles.margins} margins
              </span>
            </div>

            <div className="mini-preview-viewport">
              <div
                className={`mini-preview-sheet ${previewStyles.isLandscape ? 'landscape' : 'portrait'}`}
                style={{
                  padding: previewStyles.padding,
                  fontFamily: `"${previewStyles.bodyFont}", sans-serif`,
                  color: previewStyles.bodyColor,
                }}
              >
                {/* H1 */}
                <h1
                  className="mini-h1"
                  style={{
                    fontFamily:
                      customStyles.headingsMode === 'granular'
                        ? `"${customStyles.headings.h1?.font || selectedFont}", sans-serif`
                        : `"${customStyles.headingFont || selectedFont}", sans-serif`,
                    color:
                      customStyles.headingsMode === 'granular'
                        ? customStyles.headings.h1?.color || defaultHeadingColor
                        : customStyles.headingColor || defaultHeadingColor,
                  }}
                >
                  Document Title (H1)
                </h1>

                {/* Paragraph */}
                <p className="mini-p">
                  This live mini-preview demonstrates your active font pairings, granular heading
                  levels, link colors, and paper layout dimensions.
                </p>

                {/* H2 */}
                <h2
                  className="mini-h2"
                  style={{
                    fontFamily:
                      customStyles.headingsMode === 'granular'
                        ? `"${customStyles.headings.h2?.font || selectedFont}", sans-serif`
                        : `"${customStyles.headingFont || selectedFont}", sans-serif`,
                    color:
                      customStyles.headingsMode === 'granular'
                        ? customStyles.headings.h2?.color || defaultHeadingColor
                        : customStyles.headingColor || defaultHeadingColor,
                  }}
                >
                  Section Subheading (H2)
                </h2>

                <p className="mini-p">
                  Hyperlinks like{' '}
                  <span
                    className="mini-link"
                    style={{ color: previewStyles.linkColor }}
                  >
                    https://example.com/docs
                  </span>{' '}
                  will render in your selected accent color.
                </p>

                {/* H3 */}
                <h3
                  className="mini-h3"
                  style={{
                    fontFamily:
                      customStyles.headingsMode === 'granular'
                        ? `"${customStyles.headings.h3?.font || selectedFont}", sans-serif`
                        : `"${customStyles.headingFont || selectedFont}", sans-serif`,
                    color:
                      customStyles.headingsMode === 'granular'
                        ? customStyles.headings.h3?.color || defaultHeadingColor
                        : customStyles.headingColor || defaultHeadingColor,
                  }}
                >
                  Subsection Title (H3)
                </h3>

                <p className="mini-p">
                  All typography and layout settings synchronize seamlessly with both the live
                  editor preview and high-fidelity PDF exports.
                </p>

                {customStyles.pageNumbers && (
                  <div className="mini-page-number-footer">Page 1 of 1</div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
