import { prisma } from '@/lib/db'
import { TasksPageClient } from './client'

export default async function AdminTasksPage() {
  const tasks = await prisma.task.findMany({
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return <TasksPageClient tasks={tasks} />
}
