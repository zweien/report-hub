import Link from 'next/link'
import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { markAllReadAction } from '@/app/actions/notification'

export default async function NotificationsPage() {
  const user = await currentUser()
  if (!user) return null

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          通知
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">{unreadCount}</Badge>
          )}
        </h1>
        {unreadCount > 0 && (
          <form action={markAllReadAction}>
            <Button type="submit" variant="outline" size="sm">全部标记已读</Button>
          </form>
        )}
      </div>

      <div className="space-y-4">
        {notifications.map((n) => (
          <Card key={n.id} className={n.isRead ? 'opacity-60' : ''}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium mb-1">{n.title}</div>
                  {n.content && (
                    <div className="text-sm text-muted-foreground mb-2">{n.content}</div>
                  )}
                  <div className="text-xs text-muted-foreground">
                    {formatDate(n.createdAt)}
                  </div>
                </div>
                {!n.isRead && <Badge>未读</Badge>}
              </div>
              {n.link && (
                <Link href={n.link} className="text-sm text-primary hover:underline mt-2 inline-block">
                  查看详情
                </Link>
              )}
            </CardContent>
          </Card>
        ))}

        {notifications.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无通知
          </div>
        )}
      </div>
    </div>
  )
}
