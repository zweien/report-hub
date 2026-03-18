import { notFound, redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { EditTaskForm } from './form'

export default async function EditTaskPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin()

  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    include: {
      assignments: { select: { userId: true } },
    },
  })

  if (!task) {
    notFound()
  }

  const assignedUserIds = task.assignments.map((a) => a.userId)

  return <EditTaskForm task={task} assignedUserIds={assignedUserIds} />
}
