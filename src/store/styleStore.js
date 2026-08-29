import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { loadGoogleFont } from '../utils/fontLoader.js'
import { COLOR_PALETTES } from '../utils/colorPalettes.js'

const DEFAULT_CUSTOM_STYLES = {
  bodyFont: 'Inter',
  bodyColor: '',
  linkColor: '',
  headingsMode: 'unified', // 'unified' | 'granular'
  headingFont: 'Inter',
  headingColor: '',
  headings: {
    h1: { font: 'Inter', color: '' },
    h2: { font: 'Inter', color: '' },
    h3: { font: 'Inter', color: '' },
    h4: { font: 'Inter', color: '' },
    h5: { font: 'Inter', color: '' },
    h6: { font: 'Inter', color: '' },
  },
  paperSize: 'A4',
  margins: 'Normal', // 'Normal' (20mm) | 'Compact' (10mm) | 'Wide' (30mm) | 'None'
  orientation: 'Portrait', // 'Portrait' | 'Landscape'
  pageNumbers: false,
}

export const useStyleStore = create(
  persist(
    (set, get) => ({
      selectedFont: 'Inter',
      fontCategory: 'all', // 'all' | 'sans' | 'serif' | 'mono'
      activePalette: 'default',
      isCustomActive: false,
      customStyles: { ...DEFAULT_CUSTOM_STYLES },

      setSelectedFont: (fontName) => {
        loadGoogleFont(fontName)
        set((state) => ({
          selectedFont: fontName,
          customStyles: {
            ...state.customStyles,
            bodyFont: fontName,
            headingFont: fontName,
          },
        }))
      },

      setFontCategory: (category) => set({ fontCategory: category }),

      setActivePalette: (paletteId) => set({ activePalette: paletteId }),

      setCustomStyles: (updates) =>
        set((state) => ({
          isCustomActive: true,
          customStyles: { ...state.customStyles, ...updates },
        })),

      resetToDefaults: () =>
        set({
          selectedFont: 'Inter',
          activePalette: 'default',
          isCustomActive: false,
          customStyles: { ...DEFAULT_CUSTOM_STYLES },
        }),

      getActivePaletteDetails: () => {
        const id = get().activePalette
        return COLOR_PALETTES.find((p) => p.id === id) || COLOR_PALETTES[0]
      },
    }),
    {
      name: 'markdown-pdf-styles',
    }
  )
)
