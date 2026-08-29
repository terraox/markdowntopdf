/**
 * Curated Google Fonts Metadata & Dynamic Loader
 */

export const CURATED_FONTS = [
  // Sans-Serif
  {
    id: 'inter',
    name: 'Inter',
    category: 'sans',
    subtitle: 'Modern & crisp sans-serif',
    googleFontQuery: 'family=Inter:wght@300;400;500;600;700',
    fallback: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  {
    id: 'roboto',
    name: 'Roboto',
    category: 'sans',
    subtitle: 'Clean & balanced neo-grotesque',
    googleFontQuery: 'family=Roboto:wght@300;400;500;700',
    fallback: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    category: 'sans',
    subtitle: 'Geometric & modern styling',
    googleFontQuery: 'family=Montserrat:wght@300;400;500;600;700',
    fallback: 'sans-serif',
  },
  {
    id: 'lato',
    name: 'Lato',
    category: 'sans',
    subtitle: 'Warm & friendly sans-serif',
    googleFontQuery: 'family=Lato:wght@300;400;700',
    fallback: 'sans-serif',
  },
  {
    id: 'open-sans',
    name: 'Open Sans',
    category: 'sans',
    subtitle: 'Neutral & legible humanist',
    googleFontQuery: 'family=Open+Sans:wght@300;400;600;700',
    fallback: 'sans-serif',
  },
  {
    id: 'fira-sans',
    name: 'Fira Sans',
    category: 'sans',
    subtitle: 'Technical & sharp sans-serif',
    googleFontQuery: 'family=Fira+Sans:wght@300;400;500;700',
    fallback: 'sans-serif',
  },
  {
    id: 'ibm-plex-sans',
    name: 'IBM Plex Sans',
    category: 'sans',
    subtitle: 'Engineered corporate sans',
    googleFontQuery: 'family=IBM+Plex+Sans:wght@300;400;500;600;700',
    fallback: 'sans-serif',
  },
  {
    id: 'raleway',
    name: 'Raleway',
    category: 'sans',
    subtitle: 'Elegant & airy geometric sans',
    googleFontQuery: 'family=Raleway:wght@300;400;500;600;700',
    fallback: 'sans-serif',
  },

  // Serif
  {
    id: 'playfair-display',
    name: 'Playfair Display',
    category: 'serif',
    subtitle: 'High-contrast editorial serif',
    googleFontQuery: 'family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400',
    fallback: 'Georgia, serif',
  },
  {
    id: 'libre-baskerville',
    name: 'Libre Baskerville',
    category: 'serif',
    subtitle: 'Traditional & elegant book serif',
    googleFontQuery: 'family=Libre+Baskerville:ital,wght@0,400;0,700;1,400',
    fallback: 'Baskerville, Georgia, serif',
  },
  {
    id: 'source-serif-4',
    name: 'Source Serif Pro',
    category: 'serif',
    subtitle: 'Digital-first reading serif',
    googleFontQuery: 'family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;0,8..60,700;1,8..60,400',
    fallback: 'Georgia, serif',
  },
  {
    id: 'pt-serif',
    name: 'PT Serif',
    category: 'serif',
    subtitle: 'Universal & legible transitional serif',
    googleFontQuery: 'family=PT+Serif:ital,wght@0,400;0,700;1,400',
    fallback: 'Georgia, serif',
  },
  {
    id: 'crimson-text',
    name: 'Crimson Text',
    category: 'serif',
    subtitle: 'Classic bookish old-style serif',
    googleFontQuery: 'family=Crimson+Text:ital,wght@0,400;0,600;0,700;1,400',
    fallback: 'Garamond, Georgia, serif',
  },

  // Mono
  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    category: 'mono',
    subtitle: 'Developer-first clean monospace',
    googleFontQuery: 'family=JetBrains+Mono:wght@400;500;700',
    fallback: 'monospace',
  },
  {
    id: 'fira-code',
    name: 'Fira Code',
    category: 'mono',
    subtitle: 'Crisp programming monospace',
    googleFontQuery: 'family=Fira+Code:wght@400;500;700',
    fallback: 'monospace',
  },
]

const loadedFonts = new Set()

/**
 * Dynamically load a Google Font into the browser document head.
 * @param {string} fontName
 */
export function loadGoogleFont(fontName) {
  if (typeof document === 'undefined') return

  const font = CURATED_FONTS.find(
    (f) => f.name.toLowerCase() === fontName.toLowerCase() || f.id.toLowerCase() === fontName.toLowerCase()
  )

  if (!font || loadedFonts.has(font.id)) return

  const linkId = `google-font-${font.id}`
  if (!document.getElementById(linkId)) {
    const link = document.createElement('link')
    link.id = linkId
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?${font.googleFontQuery}&display=swap`
    document.head.appendChild(link)
    loadedFonts.add(font.id)
  }
}

/**
 * Preload all curated fonts on idle for instant switching.
 */
export function preloadAllCuratedFonts() {
  if (typeof document === 'undefined') return
  CURATED_FONTS.forEach((font) => loadGoogleFont(font.name))
}
