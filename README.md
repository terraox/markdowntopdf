# Markdown to PDF

> A self-hosted, project-based Markdown IDE with live preview and professional PDF export.

## Project Demo

<!-- Add your demo video here -->

## Features

- **🚀 Core Rendering Engines**: Full support for Mermaid diagrams (flowcharts, sequence charts), LaTeX/KaTeX math formulas, interactive checkboxes, HTML underlines, and styled callout boxes (`> Tip:`, `> Note:`, `> Warning:`).
- **🎛️ Rich Editor Toolbar**: Formatting bar with text styling (`B`, `I`, `U`, `S`, `<>`), headings (`H1`, `H2`, `H3`), lists, 3x3 table generator, and snippet inserts.
- **🛠️ Real-Time Issue Banner & Auto-Repair (`✓ Fix`)**: Detects syntax errors (unclosed tags, broken tables, inconsistent lists) and repairs them in one click.
- **✨ Intelligent Table & Layout Formatter (`✨ Beautify`)**: Formats and aligns Markdown tables with equal column widths, normalizes list indentation, and cleans redundant whitespace.
- **🎨 Style & Typography Sidebar**: Real-time Google Fonts selector with category filters (`All`, `Sans`, `Serif`, `Mono`), 13 curated typeface cards with live specimens, and 7 dual-swatch color palette presets.
- **📄 High-Fidelity PDF Export**: Headless Puppeteer export bundling dynamic Google Fonts, vector Mermaid SVGs, KaTeX styles, and custom themes.
- **🔒 100% Local & Self-Hosted**: Your data never leaves your machine. No cloud uploads, subscriptions, or limits.

---

## vs. markdowntopdf.com

**markdowntopdf.com** is a single-page file-upload converter. You drop a `.md` file in, get a PDF out, and you're done.

**This product** is a full Markdown IDE — a multi-file workspace with a live editor, rich formatting toolbar, real-time preview, typography/style customizer, and professional PDF/ZIP export. It's not a tool; it's an environment.

### Feature Comparison

| Feature | **This Product** | markdowntopdf.com |
|---|---|---|
| **Live Editor** | CodeMirror 6 with full syntax highlighting & toolbar | No editor — upload-only |
| **Rich Formatting Toolbar** | Formatting bar, H1–H3, list tools, 3x3 table generator | Not supported |
| **Syntax Repair (`✓ Fix`)** | One-click auto-repair for unclosed tags, broken tables & lists | Not supported |
| **Table Beautifier (`✨ Beautify`)** | Auto-aligns Markdown table columns & normalizes layout | Not supported |
| **Mermaid Diagrams** | Vector SVG diagrams & flowcharts (live preview + PDF export) | Not supported |
| **LaTeX / KaTeX Equations** | Inline (`$...$`) & display math (`$$...$$`) rendering | Not supported |
| **Checklists & Callouts** | Interactive task lists & styled alert cards | Basic rendering |
| **Typography Customizer** | 13 Curated Google Fonts with category filters (Sans, Serif, Mono) | Default browser fonts |
| **Color Themes** | 7 Curated color palettes with dual-swatch selectors | Not supported |
| **Real-time Preview** | Instant side-by-side preview synchronized with styles | No preview at all |
| **Multi-file Support** | Open and manage multiple `.md` files at once | Single file per conversion |
| **PDF Export Quality** | Puppeteer-rendered, print-grade PDF with vector SVGs & web fonts | Basic conversion |
| **ZIP Export** | Export full project as ZIP (preserving folder structure) | Not supported |
| **Dark / Light Mode** | Animated theme toggle, persisted preference | No theme support |
| **Self-hosted & Private** | Runs entirely on your machine — no cloud dependency | Files uploaded to third-party servers |

### Key Differentiators

#### 1. It's a full IDE, not a converter
markdowntopdf.com requires you to already have a finished `.md` file. This product lets you create, edit, and organize your Markdown from scratch — with syntax highlighting, live preview, and multi-tab management.

#### 2. Project-level thinking
Supports entire folder-based projects. Write documentation across multiple files, navigate them via a collapsible sidebar file tree, and export them all — individually or as a ZIP. markdowntopdf.com has no concept of a folder or project.

#### 3. PDF quality is night and day
PDFs are rendered by **Puppeteer** (headless Chromium), which means pixel-perfect output with proper code block styling, print backgrounds, typeset headings, and margin control. markdowntopdf.com performs a basic HTML-to-PDF conversion with no style customisation.

#### 4. Privacy-first and self-hosted
The entire stack runs locally. Your Markdown content never leaves your machine unless you choose to export it. markdowntopdf.com requires you to upload your file to their servers — a non-starter for sensitive or proprietary documentation.

#### 5. Premium UX
A genuinely modern interface with dark/light mode, smooth animations, resizable panels, and clean typography. markdowntopdf.com is a plain upload form with no design.

---

# Markdown to PDF — Technical Implementation Specification

## 1. Project Overview

Markdown to PDF is a project-based Markdown IDE with:

- Live Markdown editor
- Real-time preview
- Multi-file workspace
- Folder upload & file tree
- PDF export (single file)
- ZIP export (project level)
- Premium UI with dark/light theme

This document defines the exact tools, libraries, and external components used for each feature.

---

# 2. Tech Stack Overview

## Frontend Core
- React (TypeScript)
- Vite
- Tailwind CSS

## State Management
- Zustand

## Backend
- Node.js
- Express
- Puppeteer (PDF generation)

---

# 3. Project Setup

Follow these steps to get the project running locally on your machine.

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) (usually comes with Node.js)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/markdown-to-pdf.git
cd markdown-to-pdf
```

### 2. Frontend Setup

Install the frontend dependencies and start the development server:

```bash
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

### 3. Backend Setup

Open a new terminal window, navigate to the `server` directory, install dependencies, and start the backend:

```bash
cd server
npm install
npm run dev
```

The backend server will start (usually on `http://localhost:3001` or as configured in `server.js`).

### 4. Open the App

Navigate to `http://localhost:5173` in your browser to start using the Markdown IDE.
