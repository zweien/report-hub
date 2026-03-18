'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { z } from 'zod'

const createFeedbackSchema = z.object({
  content: z.string().optional(),
  rating: z.coerce.number().min(1).max(5).optional().nullable(),
})

export type FeedbackState = { error?: string; success?: boolean }

export async function createFeedbackAction(
  submissionId: number,
  _prevState: FeedbackState,
  formData: FormData
): Promise<FeedbackState> {
  await requireAdmin()

  const validated = createFeedbackSchema.safeParse({
    content: formData.get('content'),
    rating: formData.get('rating') || null,
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  // 检查是否已有反馈
  const existing = await prisma.feedback.findUnique({
    where: { submissionId },
  })

  if (existing) {
    await prisma.feedback.update({
      where: { submissionId },
      data: {
        content: validated.data.content || null,
        rating: validated.data.rating,
      },
    })
  } else {
    const admin = await requireAdmin()
    await prisma.feedback.create({
      data: {
        submissionId,
        adminId: admin.id,
        content: validated.data.content || null,
        rating: validated.data.rating,
      },
    })
  }

  revalidatePath('/admin/tasks')
  return { success: true }
}
