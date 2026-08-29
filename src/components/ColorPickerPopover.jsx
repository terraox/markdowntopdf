import { useState, useRef, useEffect } from 'react'
import { Pipette, RotateCcw } from 'lucide-react'

const PRESET_COLORS = [
  '#0f172a', '#1e293b', '#334155', '#475569', '#64748b',
  '#2563eb', '#3b82f6', '#0ea5e9', '#06b6d4', '#0d9488',
  '#059669', '#10b981', '#65a30d', '#ca8a04', '#d97706',
  '#ea580c', '#dc2626', '#e11d48', '#9333ea', '#4f46e5',
]

export function ColorPickerPopover({ value, defaultValue = '', onChange, label = 'Colour' }) {
  const [open, setOpen] = useState(false)
  const popoverRef = useRef(null)

  const activeColor = value || defaultValue || '#0f172a'

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  return (
    <div className="color-picker-wrapper" ref={popoverRef}>
      <button
        type="button"
        className="color-picker-trigger"
        onClick={() => setOpen(!open)}
        title={`Change ${label}`}
      >
        <span
          className="color-swatch-circle"
          style={{ backgroundColor: activeColor }}
        />
        <span className="color-code-label">{value ? value.toUpperCase() : 'AUTO'}</span>
      </button>

      {open && (
        <div className="color-picker-dropdown">
          <div className="color-picker-presets">
            {PRESET_COLORS.map((hex) => (
              <button
                key={hex}
                type="button"
                className={`preset-color-dot ${value === hex ? 'active' : ''}`}
                style={{ backgroundColor: hex }}
                onClick={() => {
                  onChange(hex)
                  setOpen(false)
                }}
              />
            ))}
          </div>

          <div className="color-picker-footer">
            <div className="color-input-row">
              <label className="native-color-label" title="Custom color picker">
                <Pipette size={13} />
                <input
                  type="color"
                  value={activeColor.startsWith('#') ? activeColor : '#0f172a'}
                  onChange={(e) => onChange(e.target.value)}
                  className="native-color-input"
                />
              </label>
              <input
                type="text"
                value={value || ''}
                placeholder={defaultValue || 'Auto'}
                onChange={(e) => onChange(e.target.value)}
                className="color-hex-input"
              />
            </div>
            {value && (
              <button
                type="button"
                className="color-reset-btn"
                onClick={() => {
                  onChange('')
                  setOpen(false)
                }}
                title="Reset to default theme color"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
