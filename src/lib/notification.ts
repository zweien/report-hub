import { prisma } from '@/lib/db'

export async function createNotification(params: {
  userId: number
  title: string
  content?: string
  link?: string
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      content: params.content || null,
      link: params.link || null,
    },
  })
}

export async function notifyAllMembers(params: {
  title: string
  content?: string
  link?: string
}) {
  const members = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true },
  })

  const notifications = members.map((m) => ({
    userId: m.id,
    title: params.title,
    content: params.content || null,
    link: params.link || null,
  }))

  if (notifications.length > 0) {
    await prisma.notification.createMany({ data: notifications })
  }
}

export async function notifyUsers(params: {
  userIds: number[]
  title: string
  content?: string
  link?: string
}) {
  if (params.userIds.length === 0) return

  const notifications = params.userIds.map((userId) => ({
    userId,
    title: params.title,
    content: params.content || null,
    link: params.link || null,
  }))

  await prisma.notification.createMany({ data: notifications })
}
