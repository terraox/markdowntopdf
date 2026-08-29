import { COLOR_PALETTES } from '../utils/colorPalettes'
import { Check } from 'lucide-react'

export function ColorPalettePicker({ activePaletteId, onSelectPalette }) {
  return (
    <div className="color-palette-picker">
      <div className="palette-grid">
        {COLOR_PALETTES.map((palette) => {
          const isSelected = palette.id === activePaletteId
          return (
            <button
              key={palette.id}
              type="button"
              className={`palette-item ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectPalette(palette.id)}
              title={`${palette.name} (${palette.description})`}
            >
              <div className="palette-swatch-dual">
                <span
                  className="palette-swatch-half primary"
                  style={{ backgroundColor: palette.previewPrimary }}
                />
                <span
                  className="palette-swatch-half accent"
                  style={{ backgroundColor: palette.previewAccent }}
                />
                {isSelected && (
                  <div className="palette-check-overlay">
                    <Check size={11} strokeWidth={3} />
                  </div>
                )}
              </div>
              <span className="palette-label">{palette.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
