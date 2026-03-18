'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function markNotificationReadAction(id: number): Promise<void> {
  const user = await requireAuth()

  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { isRead: true },
  })

  revalidatePath('/notifications')
}

export async function markAllReadAction(): Promise<void> {
  const user = await requireAuth()

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  })

  revalidatePath('/notifications')
}
