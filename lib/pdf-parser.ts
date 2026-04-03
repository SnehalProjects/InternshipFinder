import mammoth from 'mammoth'

// pdf-parse v2+ exports `PDFParse` (class), not a default function — see package `dist/pdf-parse/cjs/index.cjs`.
type PdfParseModule = typeof import('pdf-parse')
let pdfParseModule: PdfParseModule | null = null

function loadPdfParse(): PdfParseModule {
  if (!pdfParseModule) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    pdfParseModule = require('pdf-parse') as PdfParseModule
  }
  return pdfParseModule
}

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  const { PDFParse } = loadPdfParse()
  const parser = new PDFParse({ data: new Uint8Array(buffer) })
  try {
    const result = await parser.getText()
    return (result.text ?? '').trim()
  } finally {
    await parser.destroy()
  }
}

export async function extractTextFromDocx(buffer: Buffer): Promise<string> {
  const { value } = await mammoth.extractRawText({ buffer })
  return value
}

/** Unified text extraction from upload buffer using filename extension. */
export async function extractResumeText(buffer: Buffer, fileName: string): Promise<string> {
  const lower = fileName.toLowerCase()
  if (lower.endsWith('.pdf')) {
    return extractTextFromPDF(buffer)
  }
  if (lower.endsWith('.docx')) {
    return extractTextFromDocx(buffer)
  }
  return buffer.toString('utf8')
}
