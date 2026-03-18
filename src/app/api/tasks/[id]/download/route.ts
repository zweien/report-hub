import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import path from 'path'
import { createZipBuffer, getDownloadFilename, type FileToZip } from '@/lib/zip'

interface DownloadRequest {
  nameTemplate?: string
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAdmin()
    if (!user) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const { id } = await params
    const taskId = parseInt(id)
    const body: DownloadRequest = await request.json().catch(() => ({}))
    const nameTemplate = body.nameTemplate || '{name}_{title}.docx'

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignments: {
          include: { user: { select: { id: true, name: true, username: true } } },
        },
      },
    })

    if (!task) {
      return NextResponse.json({ error: '任务不存在' }, { status: 404 })
    }

    // 获取每个分配成员的最新提交
    const files: FileToZip[] = []

    for (const assignment of task.assignments) {
      const latestSubmission = await prisma.submission.findFirst({
        where: { taskId, userId: assignment.userId },
        orderBy: { version: 'desc' },
      })

      if (latestSubmission) {
        const extension = path.extname(latestSubmission.filePath) || '.docx'
        const date = latestSubmission.submittedAt.toISOString().split('T')[0].replace(/-/g, '')

        const zipName = nameTemplate
          .replace('{name}', assignment.user.name)
          .replace('{username}', assignment.user.username)
          .replace('{title}', task.title)
          .replace('{date}', date)

        // 确保有正确的文件扩展名
        const finalZipName = zipName.endsWith(extension) ? zipName : zipName.replace(/\.[^.]+$/, '') + extension

        files.push({
          filePath: path.join(process.cwd(), 'uploads', latestSubmission.filePath),
          zipPath: finalZipName,
        })
      }
    }

    if (files.length === 0) {
      return NextResponse.json({ error: '暂无提交可下载' }, { status: 400 })
    }

    const zipBuffer = await createZipBuffer(files)
    const filename = getDownloadFilename(task.title)

    return new NextResponse(new Uint8Array(zipBuffer), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(filename)}"`,
        'Content-Length': zipBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('批量下载失败:', error)
    return NextResponse.json({ error: '下载失败' }, { status: 500 })
  }
}
