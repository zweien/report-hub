import archiver from 'archiver'
import { Readable } from 'stream'

export interface FileToZip {
  filePath: string
  zipPath: string
}

export async function createZipBuffer(files: FileToZip[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    const archive = archiver('zip', { zlib: { level: 9 } })

    archive.on('data', (chunk) => chunks.push(chunk))
    archive.on('end', () => resolve(Buffer.concat(chunks)))
    archive.on('error', reject)

    for (const file of files) {
      archive.file(file.filePath, { name: file.zipPath })
    }

    archive.finalize()
  })
}

export function getDownloadFilename(taskTitle: string): string {
  const date = new Date().toISOString().split('T')[0].replace(/-/g, '')
  const sanitizedTitle = taskTitle.replace(/[<>:"/\\|?*]/g, '_')
  return `${sanitizedTitle}_提交汇总_${date}.zip`
}
