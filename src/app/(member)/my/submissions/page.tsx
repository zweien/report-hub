import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

export default async function MySubmissionsPage() {
  const user = await currentUser()
  if (!user) return null

  const submissions = await prisma.submission.findMany({
    where: { userId: user.id },
    include: {
      task: { select: { id: true, title: true, status: true } },
      feedback: { select: { id: true, rating: true, content: true } },
    },
    orderBy: [{ taskId: 'asc' }, { version: 'desc' }],
  })

  // 按任务分组
  const groupedByTask = submissions.reduce(
    (acc, sub) => {
      const taskId = sub.taskId
      if (!acc[taskId]) {
        acc[taskId] = {
          task: sub.task,
          submissions: [],
        }
      }
      acc[taskId].submissions.push(sub)
      return acc
    },
    {} as Record<number, { task: typeof submissions[0]['task']; submissions: typeof submissions }>
  )

  const taskGroups = Object.values(groupedByTask)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的提交</h1>

      <div className="space-y-6">
        {taskGroups.map((group) => (
          <Card key={group.task.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg">{group.task.title}</CardTitle>
                <Badge variant={group.task.status === 'OPEN' ? 'success' : 'secondary'}>
                  {group.task.status === 'OPEN' ? '进行中' : '已关闭'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {group.submissions.map((sub, index) => (
                  <div
                    key={sub.id}
                    className={`flex justify-between items-center p-3 rounded-lg ${
                      index === 0 ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm bg-gray-200 px-2 py-0.5 rounded">
                          v{sub.version}
                        </span>
                        {index === 0 && (
                          <span className="text-xs text-green-600 border border-green-300 px-2 py-0.5 rounded-full">
                            最新
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {formatDate(sub.submittedAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/my/submissions/${sub.id}/preview`}
                        className="text-primary hover:underline text-sm"
                      >
                        查看
                      </Link>
                      <Link
                        href={`/api/uploads/${sub.filePath.split('/').pop()}`}
                        className="text-primary hover:underline text-sm"
                        download
                      >
                        下载
                      </Link>
                      {sub.feedback && index === 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <span className="text-yellow-500">
                            {'★'.repeat(sub.feedback.rating || 0)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* 最新版本的反馈 */}
              {group.submissions[0]?.feedback?.content && (
                <div className="mt-4 bg-blue-50 p-3 rounded-lg">
                  <div className="font-medium mb-1 text-sm">
                    管理员反馈
                    {group.submissions[0].feedback.rating && (
                      <span className="ml-2 text-yellow-500">
                        {'★'.repeat(group.submissions[0].feedback.rating)}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {group.submissions[0].feedback.content}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {taskGroups.length === 0 && (
          <div className="text-center text-muted-foreground py-12">暂无提交记录</div>
        )}
      </div>
    </div>
  )
}
