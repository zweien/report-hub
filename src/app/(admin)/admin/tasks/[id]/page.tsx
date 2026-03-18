import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { DownloadDialog } from '@/components/download-dialog'

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    include: {
      createdBy: { select: { name: true } },
      submissions: {
        include: { user: { select: { id: true, name: true, username: true } } },
        orderBy: { submittedAt: 'desc' },
      },
      assignments: {
        include: { user: { select: { id: true, name: true, username: true } } },
      },
    },
  })

  if (!task) {
    notFound()
  }

  // 获取每个成员的最新提交
  const latestSubmissionsMap = new Map<number, (typeof task.submissions)[0]>()
  for (const sub of task.submissions) {
    if (!latestSubmissionsMap.has(sub.userId)) {
      latestSubmissionsMap.set(sub.userId, sub)
    }
  }

  const assignedMembers = task.assignments.map((a) => a.user)
  const submittedUserIds = new Set(latestSubmissionsMap.keys())
  const notSubmitted = assignedMembers.filter((m) => !submittedUserIds.has(m.id))
  const latestSubmissions = Array.from(latestSubmissionsMap.values())

  // 获取已提交成员的姓名列表（用于下载预览）
  const submittedMemberNames = latestSubmissions.map((s) => s.user.name)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{task.title}</h1>
        <div className="flex items-center gap-3">
          <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
            {task.status === 'OPEN' ? '进行中' : '已关闭'}
          </Badge>
          <DownloadDialog
            taskId={task.id}
            taskTitle={task.title}
            memberNames={submittedMemberNames}
            disabled={latestSubmissions.length === 0}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>任务信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <span className="text-muted-foreground">描述：</span>
            {task.description || '无'}
          </div>
          <div>
            <span className="text-muted-foreground">创建人：</span>
            {task.createdBy.name}
          </div>
          <div>
            <span className="text-muted-foreground">创建时间：</span>
            {formatDate(task.createdAt)}
          </div>
          <div>
            <span className="text-muted-foreground">截止时间：</span>
            {task.deadline ? formatDate(task.deadline) : '无'}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              已提交 ({latestSubmissions.length}/{assignedMembers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {latestSubmissions.map((s) => (
                <li key={s.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span>{s.user.name}</span>
                    <span className="text-xs text-muted-foreground">v{s.version}</span>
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
              {latestSubmissions.length === 0 && (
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
                <li key={m.id} className="text-sm">
                  {m.name}
                </li>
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
