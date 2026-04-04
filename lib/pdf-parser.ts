import mammoth from 'mammoth'

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  // Use the standard pdf-parse for better serverless compatibility
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdf = require('pdf-parse')
  try {
    const data = await pdf(buffer)
    return (data.text || '').trim()
  } catch (err) {
    console.error('PDF extraction error:', err)
    return ''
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
