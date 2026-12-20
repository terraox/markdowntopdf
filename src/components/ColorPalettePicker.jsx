import { useState } from 'react'
import { COLOR_PALETTES } from '../utils/colorPalettes.js'

export function ColorPalettePicker({ activePaletteId, onSelectPalette }) {
  const [hoveredPalette, setHoveredPalette] = useState(null)

  return (
    <div className="color-palette-picker-container">
      {/* ── Active Hover Tooltip ── */}
      {hoveredPalette && (
        <div className="palette-hover-tooltip">
          {hoveredPalette.description}
        </div>
      )}

      {/* ── 5x2 Swatch Pill Grid ── */}
      <div className="palette-capsule-grid">
        {COLOR_PALETTES.map((palette) => {
          const isSelected = palette.id === activePaletteId
          const [c1, c2, c3] = palette.swatches

          return (
            <button
              key={palette.id}
              type="button"
              className={`palette-capsule-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectPalette(palette.id)}
              onMouseEnter={() => setHoveredPalette(palette)}
              onMouseLeave={() => setHoveredPalette(null)}
              aria-label={`${palette.name} - ${palette.description}`}
            >
              <div className="tri-swatch-group">
                <span
                  className="tri-swatch-dot dot-1"
                  style={{ backgroundColor: c1 }}
                />
                <span
                  className="tri-swatch-dot dot-2"
                  style={{ backgroundColor: c2 }}
                />
                <span
                  className="tri-swatch-dot dot-3"
                  style={{ backgroundColor: c3 }}
                />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
