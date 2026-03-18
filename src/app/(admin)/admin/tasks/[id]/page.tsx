import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    include: {
      createdBy: { select: { name: true } },
      submissions: {
        include: { user: { select: { id: true, name: true, username: true } } },
      },
    },
  })

  if (!task) {
    notFound()
  }

  const allMembers = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true, name: true, username: true },
  })

  const submittedUserIds = new Set(task.submissions.map((s) => s.userId))
  const notSubmitted = allMembers.filter((m) => !submittedUserIds.has(m.id))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{task.title}</h1>
        <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
          {task.status === 'OPEN' ? '进行中' : '已关闭'}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>任务信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div><span className="text-muted-foreground">描述：</span>{task.description || '无'}</div>
          <div><span className="text-muted-foreground">创建人：</span>{task.createdBy.name}</div>
          <div><span className="text-muted-foreground">创建时间：</span>{formatDate(task.createdAt)}</div>
          <div><span className="text-muted-foreground">截止时间：</span>{task.deadline ? formatDate(task.deadline) : '无'}</div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">已提交 ({task.submissions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {task.submissions.map((s) => (
                <li key={s.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span>{s.user.name}</span>
                    <Link
                      href={`/admin/submissions/${s.id}/preview`}
                      className="text-primary hover:underline text-sm mr-2"
                    >
                      预览
                    </Link>
                  </div>
                  <span className="text-muted-foreground">{formatDate(s.submittedAt)}</span>
                </li>
              ))}
              {task.submissions.length === 0 && (
                <li className="text-muted-foreground">暂无提交</li>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">未提交 ({notSubmitted.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {notSubmitted.map((m) => (
                <li key={m.id} className="text-sm">{m.name}</li>
              ))}
              {notSubmitted.length === 0 && (
                <li className="text-muted-foreground">全部已提交</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Link href="/admin/tasks">
        <Button variant="outline">返回列表</Button>
      </Link>
    </div>
  )
}
