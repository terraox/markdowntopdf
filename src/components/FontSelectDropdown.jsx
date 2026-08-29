import { useState, useRef, useEffect } from 'react'
import { CURATED_FONTS, loadGoogleFont } from '../utils/fontLoader'
import { ChevronDown, Check } from 'lucide-react'

export function FontSelectDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef(null)

  const activeFont = CURATED_FONTS.find(
    (f) => f.name.toLowerCase() === (value || 'Inter').toLowerCase()
  ) || CURATED_FONTS[0]

  useEffect(() => {
    loadGoogleFont(activeFont.name)
  }, [activeFont.name])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div className="font-dropdown-wrapper" ref={dropdownRef}>
      <button
        type="button"
        className="font-dropdown-trigger"
        onClick={() => setOpen(!open)}
      >
        <span
          className="font-dropdown-name"
          style={{ fontFamily: `"${activeFont.name}", sans-serif` }}
        >
          {activeFont.name}
        </span>
        <ChevronDown size={14} className={`dropdown-chevron ${open ? 'open' : ''}`} />
      </button>

      {open && (
        <div className="font-dropdown-menu">
          <div className="font-dropdown-grid">
            {CURATED_FONTS.map((font) => {
              const isSelected = font.name.toLowerCase() === activeFont.name.toLowerCase()
              return (
                <button
                  key={font.id}
                  type="button"
                  className={`font-dropdown-item ${isSelected ? 'selected' : ''}`}
                  onClick={() => {
                    loadGoogleFont(font.name)
                    onChange(font.name)
                    setOpen(false)
                  }}
                  onMouseEnter={() => loadGoogleFont(font.name)}
                >
                  <div className="font-item-info">
                    <span
                      className="font-item-name"
                      style={{ fontFamily: `"${font.name}", sans-serif` }}
                    >
                      {font.name}
                    </span>
                    <span className="font-item-category">{font.category}</span>
                  </div>
                  {isSelected && <Check size={13} className="font-item-check" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
