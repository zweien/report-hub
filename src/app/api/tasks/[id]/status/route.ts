import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin()
    const { id } = await params
    const taskId = parseInt(id)
    const { status } = await request.json()

    if (status === 'CLOSED') {
      await prisma.task.update({
        where: { id: taskId },
        data: { status: 'CLOSED', closedAt: new Date() },
      })
    } else if (status === 'OPEN') {
      await prisma.task.update({
        where: { id: taskId },
        data: { status: 'OPEN', closedAt: null },
      })
    } else {
      return NextResponse.json({ error: '无效的状态' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Update task status error:', error)
    return NextResponse.json({ error: '操作失败' }, { status: 500 })
  }
}
