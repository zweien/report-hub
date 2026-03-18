'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { notifyUsers } from '@/lib/notification'
import { z } from 'zod'

const createTaskSchema = z.object({
  title: z.string().min(1, '请输入任务标题'),
  description: z.string().optional(),
  deadline: z.string().optional(),
  memberIds: z.array(z.number()).min(1, '请至少选择一个成员'),
})

export type TaskState = { error?: string; success?: boolean }

export async function createTaskAction(
  _prevState: TaskState,
  formData: FormData
): Promise<TaskState> {
  const admin = await requireAdmin()

  // 解析 memberIds（从 JSON 字符串）
  const memberIdsStr = formData.get('memberIds') as string
  const memberIds = memberIdsStr ? JSON.parse(memberIdsStr) : []

  const validated = createTaskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    deadline: formData.get('deadline'),
    memberIds,
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  const task = await prisma.task.create({
    data: {
      title: validated.data.title,
      description: validated.data.description || null,
      deadline: validated.data.deadline ? new Date(validated.data.deadline) : null,
      createdById: admin.id,
      assignments: {
        create: validated.data.memberIds.map((userId) => ({ userId })),
      },
    },
  })

  // 发送通知给选中的成员
  await notifyUsers({
    userIds: validated.data.memberIds,
    title: `新任务: ${task.title}`,
    content: validated.data.description || '请及时提交思想汇报',
    link: `/my/tasks`,
  })

  revalidatePath('/admin/tasks')
  redirect('/admin/tasks')
}

export async function closeTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.update({
    where: { id: taskId },
    data: { status: 'CLOSED', closedAt: new Date() },
  })

  revalidatePath('/admin/tasks')
}

export async function reopenTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.update({
    where: { id: taskId },
    data: { status: 'OPEN', closedAt: null },
  })

  revalidatePath('/admin/tasks')
}

export async function deleteTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.delete({ where: { id: taskId } })

  revalidatePath('/admin/tasks')
}
