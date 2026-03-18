import Link from 'next/link'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { closeTaskAction, reopenTaskAction, deleteTaskAction } from '@/app/actions/task'

export default async function AdminTasksPage() {
  const tasks = await prisma.task.findMany({
    include: {
      createdBy: { select: { name: true } },
      _count: { select: { submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">任务管理</h1>
        <Link href="/admin/tasks/new">
          <Button>新建任务</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Link href={`/admin/tasks/${task.id}`} className="font-semibold hover:text-primary">
                      {task.title}
                    </Link>
                    <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
                      {task.status === 'OPEN' ? '进行中' : '已关闭'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>创建人: {task.createdBy.name}</div>
                    <div>创建时间: {formatDate(task.createdAt)}</div>
                    <div>截止时间: {task.deadline ? formatDate(task.deadline) : '无'}</div>
                    <div>提交数: {task._count.submissions}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link href={`/admin/tasks/${task.id}/edit`}>
                    <Button type="button" variant="outline" size="sm">编辑</Button>
                  </Link>
                  {task.status === 'OPEN' ? (
                    <form action={closeTaskAction.bind(null, task.id)}>
                      <Button type="submit" variant="outline" size="sm">关闭</Button>
                    </form>
                  ) : (
                    <form action={reopenTaskAction.bind(null, task.id)}>
                      <Button type="submit" variant="outline" size="sm">重新开放</Button>
                    </form>
                  )}
                  <form action={deleteTaskAction.bind(null, task.id)}>
                    <Button type="submit" variant="destructive" size="sm">删除</Button>
                  </form>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无任务，点击上方按钮创建
          </div>
        )}
      </div>
    </div>
  )
}
