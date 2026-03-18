'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { saveDocxFile, extractTextFromDocx } from '@/lib/docx'

export type SubmissionState = { error?: string; success?: boolean }

export async function submitDocxAction(
  taskId: number,
  _prevState: SubmissionState,
  formData: FormData
): Promise<SubmissionState> {
  const user = await requireAuth()

  const file = formData.get('file') as File | null
  if (!file) {
    return { error: '请选择文件' }
  }

  if (!file.name.endsWith('.docx')) {
    return { error: '只支持 .docx 格式文件' }
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    return { error: '任务不存在' }
  }

  if (task.status !== 'OPEN') {
    return { error: '任务已关闭' }
  }

  const existing = await prisma.submission.findUnique({
    where: { taskId_userId: { taskId, userId: user.id } },
  })

  const version = existing ? existing.version + 1 : 1

  const filename = await saveDocxFile(file, taskId, user.id, version)

  const contentText = await extractTextFromDocx(filename)

  if (existing) {
    await prisma.submission.update({
      where: { id: existing.id },
      data: {
        filePath: filename,
        contentText,
        version,
        submittedAt: new Date(),
      },
    })
  } else {
    await prisma.submission.create({
      data: {
        taskId,
        userId: user.id,
        filePath: filename,
        contentText,
        version,
      },
    })
  }

  revalidatePath('/my/tasks')
  revalidatePath('/my/submissions')
  return { success: true }
}
