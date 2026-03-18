import mammoth from 'mammoth'
import { writeFile, readFile } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

export async function saveDocxFile(
  file: File,
  taskId: number,
  userId: number,
  version: number
): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer())
  const filename = `task_${taskId}_user_${userId}_v${version}.docx`
  const filepath = path.join(UPLOAD_DIR, filename)
  await writeFile(filepath, buffer)
  return filename
}

export async function extractTextFromDocx(filename: string): Promise<string> {
  const filepath = path.join(UPLOAD_DIR, filename)
  const buffer = await readFile(filepath)
  const result = await mammoth.extractRawText({ buffer })
  return result.value
}

export async function docxToHtml(filename: string): Promise<string> {
  const filepath = path.join(UPLOAD_DIR, filename)
  const buffer = await readFile(filepath)
  const result = await mammoth.convertToHtml({ buffer })
  return result.value
}
