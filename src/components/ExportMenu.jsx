import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download, Archive, Files } from 'lucide-react'
import JSZip from 'jszip'
import { useWorkspaceStore } from '../store/workspaceStore'
import {
  buildPdfHtml,
  generatePdfBlob,
  downloadBlob,
  mdNameToPdf,
  getPdfGenerationOptions,
  PDF_SERVER_HINT,
} from '../utils/exportUtils'

export function ExportMenu() {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState(null) // null | 'exporting' | string (progress)
  const [theme, setTheme] = useState('light') // 'light' | 'dark' | 'both'
  const menuRef = useRef(null)

  const { isExporting, setIsExporting, getActiveContent, activeFile, files } = useWorkspaceStore()

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const withExporting = async (fn) => {
    setIsExporting(true)
    setOpen(false)
    try {
      await fn()
    } catch (err) {
      alert(`Export failed: ${err.message}\n\n${PDF_SERVER_HINT}`)
    } finally {
      setIsExporting(false)
      setStatus(null)
    }
  }

  // Every (file, theme) pair to export, in order. PDFs are generated one at a
  // time and all but the last ask the server to keep its browser open.
  const buildJobs = (fileEntries) => {
    const themesToExport = theme === 'both' ? ['light', 'dark'] : [theme]
    return fileEntries.flatMap(([filename, content], fileIndex) =>
      themesToExport.map((t) => ({
        filename,
        content,
        fileIndex,
        t,
        suffix: theme === 'both' ? `-${t}` : '',
      })),
    )
  }

  const runJobs = async (jobs, onProgress, onPdf) => {
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i]
      onProgress(job)
      const title = job.filename.replace(/\.mdx?$/, '')
      const html = buildPdfHtml(job.content, job.t, title)
      const blob = await generatePdfBlob(html, getPdfGenerationOptions(job.t), {
        keepOpen: i < jobs.length - 1,
      })
      await onPdf(job, blob)
    }
  }

  // Slight gap between downloads so the browser does not block them
  const downloadWithGap = async (job, blob) => {
    downloadBlob(blob, mdNameToPdf(job.filename, job.suffix))
    await new Promise((r) => setTimeout(r, 300))
  }

  // ── Option 1: current file → PDF ──────────────────────────────
  const exportCurrent = () => withExporting(async () => {
    const jobs = buildJobs([[activeFile ?? 'document.md', getActiveContent()]])
    await runJobs(jobs, () => setStatus('Exporting…'), downloadWithGap)
  })

  // ── Option 2: all files → ZIP of PDFs ─────────────────────────
  const exportAllZip = () => withExporting(async () => {
    const entries = Object.entries(files)
    const zip = new JSZip()
    await runJobs(
      buildJobs(entries),
      (job) => setStatus(`Generating ${job.fileIndex + 1}/${entries.length}: ${job.filename}`),
      (job, blob) => zip.file(mdNameToPdf(job.filename, job.suffix), blob),
    )
    setStatus('Building ZIP…')
    const zipBlob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(zipBlob, `markdowntopdf-export${theme !== 'both' ? `-${theme}` : ''}.zip`)
  })

  // ── Option 3: all files → individual PDF downloads ────────────
  const exportAllIndividual = () => withExporting(async () => {
    const entries = Object.entries(files)
    await runJobs(
      buildJobs(entries),
      (job) => setStatus(`Downloading ${job.fileIndex + 1}/${entries.length}: ${job.filename}`),
      downloadWithGap,
    )
  })

  const busy = isExporting

  return (
    <div className="export-menu" ref={menuRef}>
      <button
        className={`export-btn-main ${busy ? 'export-btn-group--busy' : ''}`}
        onClick={() => !busy && setOpen((o) => !o)}
        disabled={busy}
        title="Export options"
        style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
      >
        <Download size={13} />
        {busy ? (status ?? 'Exporting…') : 'Export PDF'}
        <ChevronDown size={13} className={open ? 'rotate-180' : ''} style={{ marginLeft: '4px' }}/>
      </button>

      {open && (
        <div className="export-dropdown">
          <div style={{ padding: '8px 12px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <label style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>Theme:</label>
            <select 
              value={theme} 
              onChange={e => setTheme(e.target.value)}
              style={{
                flex: 1, padding: '4px', borderRadius: '4px', border: '1px solid var(--border)', 
                fontSize: '13px', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none'
              }}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="both">Both (Light & Dark)</option>
            </select>
          </div>
          <div className="export-divider" />
          <button className="export-option" onClick={exportCurrent}>
            <Download size={14} />
            <span>
              <strong>Current file</strong>
              <span className="export-option-sub">Export active tab as PDF</span>
            </span>
          </button>
          <div className="export-divider" />
          <button className="export-option" onClick={exportAllZip}>
            <Archive size={14} />
            <span>
              <strong>All files — ZIP</strong>
              <span className="export-option-sub">Bundle all PDFs into one .zip</span>
            </span>
          </button>
          <button className="export-option" onClick={exportAllIndividual}>
            <Files size={14} />
            <span>
              <strong>All files — Individual</strong>
              <span className="export-option-sub">Download each file as a PDF</span>
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
