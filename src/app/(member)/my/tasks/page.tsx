import Link from 'next/link'
import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function MyTasksPage() {
  const user = await currentUser()
  if (!user) return null

  const tasks = await prisma.task.findMany({
    where: {
      status: 'OPEN',
      assignments: { some: { userId: user.id } },
    },
    include: {
      submissions: {
        where: { userId: user.id },
        select: { id: true, submittedAt: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的任务</h1>

      <div className="space-y-4">
        {tasks.map((task) => {
          const submitted = task.submissions.length > 0
          return (
            <Card key={task.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">{task.title}</span>
                      <Badge variant={submitted ? 'success' : 'warning'}>
                        {submitted ? '已提交' : '未提交'}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {task.description && <div>{task.description}</div>}
                      <div>截止时间: {task.deadline ? formatDate(task.deadline) : '无'}</div>
                      {submitted && (
                        <div>提交时间: {formatDate(task.submissions[0].submittedAt)}</div>
                      )}
                    </div>
                  </div>
                  <Link href={`/my/submissions/new?taskId=${task.id}`}>
                    <Button size="sm">
                      {submitted ? '修改提交' : '提交文档'}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无待办任务
          </div>
        )}
      </div>
    </div>
  )
}
