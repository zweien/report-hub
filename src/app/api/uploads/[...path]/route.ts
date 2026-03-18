import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathParts } = await params
  const filename = pathParts.join('/')

  // Security: Resolve the path and verify it's within UPLOAD_DIR
  const resolvedPath = path.resolve(UPLOAD_DIR, filename)
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
    return new NextResponse('Forbidden', { status: 403 })
  }

  try {
    const file = await readFile(resolvedPath)
    return new NextResponse(file, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${path.basename(filename)}"`,
      },
    })
  } catch {
    return new NextResponse('File not found', { status: 404 })
  }
}
