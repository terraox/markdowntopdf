import { useEffect } from 'react'
import { Check } from 'lucide-react'
import { loadGoogleFont } from '../utils/fontLoader'

export function FontCard({ font, isSelected, onSelect }) {
  useEffect(() => {
    // Load font definition so preview specimen renders accurately
    loadGoogleFont(font.name)
  }, [font.name])

  return (
    <button
      type="button"
      className={`font-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(font.name)}
      onMouseEnter={() => loadGoogleFont(font.name)}
      style={{ fontFamily: `"${font.name}", ${font.fallback}` }}
    >
      <div className="font-card-left">
        <div className="font-card-name">{font.name}</div>
        <div className="font-card-subtitle">{font.subtitle}</div>
      </div>
      <div className="font-card-right">
        <span className="font-card-specimen">Aa</span>
        {isSelected && (
          <div className="font-card-check">
            <Check size={12} strokeWidth={3} />
          </div>
        )}
      </div>
    </button>
  )
}
