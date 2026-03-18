import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function MySubmissionsPage() {
  const user = await currentUser()
  if (!user) return null

  const submissions = await prisma.submission.findMany({
    where: { userId: user.id },
    include: {
      task: { select: { id: true, title: true, status: true } },
      feedback: { select: { id: true, rating: true, content: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的提交</h1>

      <div className="space-y-4">
        {submissions.map((sub) => (
          <Card key={sub.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-semibold">{sub.task.title}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    版本 {sub.version}
                  </span>
                </div>
                <Badge variant={sub.task.status === 'OPEN' ? 'success' : 'secondary'}>
                  {sub.task.status === 'OPEN' ? '进行中' : '已关闭'}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                提交时间: {formatDate(sub.submittedAt)}
              </div>
              {sub.feedback && (
                <div className="bg-gray-50 p-3 rounded mt-2">
                  <div className="font-medium mb-1">
                    管理员反馈
                    {sub.feedback.rating && (
                      <span className="ml-2 text-yellow-500">
                        {'★'.repeat(sub.feedback.rating)}
                      </span>
                    )}
                  </div>
                  {sub.feedback.content && (
                    <div className="text-sm text-muted-foreground">{sub.feedback.content}</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {submissions.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无提交记录
          </div>
        )}
      </div>
    </div>
  )
}
