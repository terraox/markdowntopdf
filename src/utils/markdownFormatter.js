/**
 * Markdown Formatter & Syntax Repair Engine
 * Provides syntax issue detection, auto-fix, and table/layout beautification.
 */

/**
 * Split content into lines while keeping track of code block boundaries.
 * @param {string} content
 * @returns {{ lines: string[], isCodeBlock: boolean[] }}
 */
function parseCodeBlocks(content) {
  const lines = content.split('\n');
  const isCodeBlock = new Array(lines.length).fill(false);
  let inCode = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('```') || line.startsWith('~~~')) {
      inCode = !inCode;
      isCodeBlock[i] = true;
    } else if (inCode) {
      isCodeBlock[i] = true;
    }
  }

  return { lines, isCodeBlock };
}

/**
 * Detect common Markdown syntax issues in document.
 * @param {string} content
 * @returns {{ issueCount: number, issues: Array<{ type: string, message: string, line: number, preview: string }> }}
 */
export function detectMarkdownIssues(content) {
  if (!content || typeof content !== 'string') {
    return { issueCount: 0, issues: [] };
  }

  const { lines, isCodeBlock } = parseCodeBlocks(content);
  const issues = [];

  for (let i = 0; i < lines.length; i++) {
    if (isCodeBlock[i]) continue;
    const line = lines[i];
    const lineNum = i + 1;

    // Skip empty lines or horizontal rules
    if (!line.trim() || /^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) continue;

    // 1. Check unclosed inline code (odd number of backticks outside code blocks)
    const cleanLine = line.replace(/\\`/g, '');
    const backtickMatches = cleanLine.match(/`/g);
    if (backtickMatches && backtickMatches.length % 2 !== 0) {
      issues.push({
        type: 'unclosed_code',
        message: 'Unclosed inline code delimiter (`)',
        line: lineNum,
        preview: line.slice(0, 40),
      });
    }

    // 2. Check unclosed bold (** or __) outside inline code
    const withoutInlineCode = cleanLine.replace(/`[^`]*`/g, '');
    const boldMatches = withoutInlineCode.match(/\*\*/g);
    if (boldMatches && boldMatches.length % 2 !== 0) {
      issues.push({
        type: 'unclosed_bold',
        message: 'Unclosed bold markdown token (**)',
        line: lineNum,
        preview: line.slice(0, 40),
      });
    }

    // 3. Check unclosed strikethrough (~~)
    const strikeMatches = withoutInlineCode.match(/~~/g);
    if (strikeMatches && strikeMatches.length % 2 !== 0) {
      issues.push({
        type: 'unclosed_strikethrough',
        message: 'Unclosed strikethrough token (~~)',
        line: lineNum,
        preview: line.slice(0, 40),
      });
    }

    // 4. Check unclosed HTML tags (<u>, <code>, <b>, <i>, <mark>)
    const htmlTags = ['u', 'code', 'b', 'i', 'mark', 'span', 'em', 'strong'];
    for (const tag of htmlTags) {
      const openRegex = new RegExp(`<${tag}(?:\\s+[^>]*)?>`, 'gi');
      const closeRegex = new RegExp(`</${tag}>`, 'gi');
      const openCount = (line.match(openRegex) || []).length;
      const closeCount = (line.match(closeRegex) || []).length;
      if (openCount > closeCount) {
        issues.push({
          type: 'unclosed_html_tag',
          message: `Unclosed <${tag}> tag`,
          line: lineNum,
          preview: line.slice(0, 40),
        });
      }
    }

    // 5. Check unclosed Markdown links: [text](url without closing paren
    const unclosedLink = /\[[^\]]+\]\([^)\n]*$/.test(line);
    if (unclosedLink) {
      issues.push({
        type: 'unclosed_link',
        message: 'Unclosed link or image destination parentheses',
        line: lineNum,
        preview: line.slice(0, 40),
      });
    }

    // 6. Check malformed table rows
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const pipeCount = (line.match(/\|/g) || []).length;
      if (pipeCount < 3) {
        issues.push({
          type: 'malformed_table',
          message: 'Table row has fewer than 2 columns',
          line: lineNum,
          preview: line.slice(0, 40),
        });
      }
    }
  }

  // 7. Check non-sequential ordered lists
  let currentListNum = 0;
  let inOrderedList = false;

  for (let i = 0; i < lines.length; i++) {
    if (isCodeBlock[i]) {
      inOrderedList = false;
      continue;
    }
    const line = lines[i];
    const match = line.match(/^(\s*)(\d+)\.\s+/);
    if (match) {
      const num = parseInt(match[2], 10);
      if (!inOrderedList) {
        inOrderedList = true;
        currentListNum = num;
      } else {
        if (num !== currentListNum + 1 && num !== 1) {
          issues.push({
            type: 'inconsistent_list',
            message: `Non-sequential list numbering (expected ${currentListNum + 1}., found ${num}.)`,
            line: i + 1,
            preview: line.slice(0, 40),
          });
        }
        currentListNum = num;
      }
    } else if (line.trim() === '') {
      inOrderedList = false;
    }
  }

  return {
    issueCount: issues.length,
    issues,
  };
}

/**
 * Automatically repair common syntax issues in Markdown.
 * @param {string} content
 * @returns {string}
 */
export function fixMarkdown(content) {
  if (!content || typeof content !== 'string') return content;

  const { lines, isCodeBlock } = parseCodeBlocks(content);
  const fixedLines = [...lines];

  // 1. Repair per-line dangling delimiters and tags
  for (let i = 0; i < fixedLines.length; i++) {
    if (isCodeBlock[i]) continue;
    let line = fixedLines[i];
    if (!line.trim() || /^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) continue;

    // Auto-close dangling inline code (`)
    const cleanLine = line.replace(/\\`/g, '');
    const backticks = cleanLine.match(/`/g);
    if (backticks && backticks.length % 2 !== 0) {
      line += '`';
    }

    // Auto-close dangling bold (**)
    const withoutCode = line.replace(/`[^`]*`/g, '');
    const bolds = withoutCode.match(/\*\*/g);
    if (bolds && bolds.length % 2 !== 0) {
      line += '**';
    }

    // Auto-close dangling strikethrough (~~)
    const strikes = withoutCode.match(/~~/g);
    if (strikes && strikes.length % 2 !== 0) {
      line += '~~';
    }

    // Auto-close dangling HTML tags
    const htmlTags = ['u', 'code', 'b', 'i', 'mark', 'span', 'em', 'strong'];
    for (const tag of htmlTags) {
      const openRegex = new RegExp(`<${tag}(?:\\s+[^>]*)?>`, 'gi');
      const closeRegex = new RegExp(`</${tag}>`, 'gi');
      const openCount = (line.match(openRegex) || []).length;
      const closeCount = (line.match(closeRegex) || []).length;
      if (openCount > closeCount) {
        line += `</${tag}>`.repeat(openCount - closeCount);
      }
    }

    // Auto-close dangling link paren
    if (/\[[^\]]+\]\([^)\n]*$/.test(line)) {
      line += ')';
    }

    fixedLines[i] = line;
  }

  // 2. Fix numbered list sequences
  let currentExpected = 1;
  let inOrderedList = false;

  for (let i = 0; i < fixedLines.length; i++) {
    if (isCodeBlock[i]) {
      inOrderedList = false;
      continue;
    }
    const line = fixedLines[i];
    const match = line.match(/^(\s*)(\d+)\.(\s+.*)$/);
    if (match) {
      const indent = match[1];
      const rest = match[3];
      if (!inOrderedList) {
        inOrderedList = true;
        currentExpected = 1;
      }
      fixedLines[i] = `${indent}${currentExpected}.${rest}`;
      currentExpected++;
    } else if (line.trim() === '') {
      inOrderedList = false;
    }
  }

  return fixedLines.join('\n');
}

/**
 * Format and align Markdown tables so pipes align evenly.
 * @param {string[]} lines
 * @returns {string[]}
 */
function beautifyTables(lines) {
  const result = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Check if start of a table
    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      const tableLines = [];
      let j = i;
      while (j < lines.length && lines[j].trim().startsWith('|') && lines[j].trim().endsWith('|')) {
        tableLines.push(lines[j].trim());
        j++;
      }

      if (tableLines.length >= 2) {
        // Parse rows and cells
        const parsedRows = tableLines.map((row) => {
          const inner = row.replace(/^\|/, '').replace(/\|$/, '');
          return inner.split('|').map((cell) => cell.trim());
        });

        // Determine column count and max width per column
        let colCount = 0;
        parsedRows.forEach((r) => {
          if (r.length > colCount) colCount = r.length;
        });

        const colWidths = new Array(colCount).fill(3); // minimum width 3 for '---'

        parsedRows.forEach((row, rowIdx) => {
          row.forEach((cell, colIdx) => {
            if (rowIdx === 1) {
              const isLeftAligned = cell.startsWith(':');
              const isRightAligned = cell.endsWith(':');
              let len = 3;
              if (isLeftAligned && isRightAligned) len = 4;
              if (len > colWidths[colIdx]) colWidths[colIdx] = len;
            } else {
              if (cell.length > colWidths[colIdx]) {
                colWidths[colIdx] = cell.length;
              }
            }
          });
        });

        // Format aligned table rows
        const formattedTable = parsedRows.map((row, rowIdx) => {
          const cells = [];
          for (let c = 0; c < colCount; c++) {
            const cell = row[c] ?? '';
            const width = colWidths[c];

            if (rowIdx === 1) {
              // Separator row: preserve alignment colons matching exact width
              const isLeft = cell.startsWith(':');
              const isRight = cell.endsWith(':');
              let inner = '-'.repeat(Math.max(3, width));
              if (isLeft && isRight) {
                inner = `:${'-'.repeat(Math.max(1, width - 2))}:`;
              } else if (isLeft) {
                inner = `:${'-'.repeat(Math.max(2, width - 1))}`;
              } else if (isRight) {
                inner = `${'-'.repeat(Math.max(2, width - 1))}:`;
              }
              cells.push(` ${inner} `);
            } else {
              // Content cell (left-aligned with padding)
              const padded = cell.padEnd(width, ' ');
              cells.push(` ${padded} `);
            }
          }
          return `|${cells.join('|')}|`;
        });

        result.push(...formattedTable);
        i = j;
        continue;
      }
    }

    result.push(line);
    i++;
  }

  return result;
}

/**
 * Intelligent Markdown Beautifier
 * Normalizes table alignments, trims whitespace, standardizes indentation, and collapses multiple blank lines.
 * @param {string} content
 * @returns {string}
 */
export function beautifyMarkdown(content) {
  if (!content || typeof content !== 'string') return content;

  const { lines, isCodeBlock } = parseCodeBlocks(content);

  // 1. Process non-code lines for trimming trailing spaces
  const processedLines = lines.map((line, idx) => {
    if (isCodeBlock[idx]) return line;
    return line.trimEnd();
  });

  // 2. Beautify tables
  const tableBeautified = beautifyTables(processedLines);

  // 3. Normalize multiple empty lines (max 1 empty line between content blocks)
  const normalizedLines = [];
  let blankCount = 0;

  for (let i = 0; i < tableBeautified.length; i++) {
    const line = tableBeautified[i];
    if (line.trim() === '') {
      blankCount++;
      if (blankCount <= 1) {
        normalizedLines.push('');
      }
    } else {
      blankCount = 0;
      normalizedLines.push(line);
    }
  }

  return normalizedLines.join('\n');
}
