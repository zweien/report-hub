'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { formatDate } from '@/lib/utils'

interface Task {
  id: number
  title: string
  status: 'OPEN' | 'CLOSED'
  createdAt: Date
  deadline: Date | null
  createdBy: { name: string }
  _count: { submissions: number }
}

interface TasksPageClientProps {
  tasks: Task[]
}

export function TasksPageClient({ tasks }: TasksPageClientProps) {
  const router = useRouter()
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleStatusChange = async (taskId: number, newStatus: 'OPEN' | 'CLOSED') => {
    try {
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        toast.success(newStatus === 'CLOSED' ? '任务已关闭' : '任务已重新开放')
        router.refresh()
      } else {
        toast.error('操作失败')
      }
    } catch {
      toast.error('操作失败')
    }
  }

  const handleDelete = async (taskId: number) => {
    setDeletingId(taskId)
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        toast.success('任务已删除')
        router.refresh()
      } else {
        toast.error('删除失败')
      }
    } catch {
      toast.error('删除失败')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">任务管理</h1>
          <p className="text-muted-foreground">管理和监控所有收集任务</p>
        </div>
        <Link href="/admin/tasks/new">
          <Button>新建任务</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {tasks.map((task) => (
          <Card key={task.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <Link
                      href={`/admin/tasks/${task.id}`}
                      className="font-semibold hover:text-primary truncate"
                    >
                      {task.title}
                    </Link>
                    <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
                      {task.status === 'OPEN' ? '进行中' : '已关闭'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm text-muted-foreground">
                    <div>
                      <span className="font-medium">创建人: </span>
                      {task.createdBy.name}
                    </div>
                    <div>
                      <span className="font-medium">创建: </span>
                      {formatDate(task.createdAt)}
                    </div>
                    <div>
                      <span className="font-medium">截止: </span>
                      {task.deadline ? formatDate(task.deadline) : '无'}
                    </div>
                    <div>
                      <span className="font-medium">提交: </span>
                      {task._count.submissions} 份
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0 flex-wrap">
                  <Link href={`/admin/tasks/${task.id}/edit`}>
                    <Button variant="outline" size="sm">
                      编辑
                    </Button>
                  </Link>
                  {task.status === 'OPEN' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusChange(task.id, 'CLOSED')}
                    >
                      关闭
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleStatusChange(task.id, 'OPEN')}
                    >
                      重新开放
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        删除
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认删除</AlertDialogTitle>
                        <AlertDialogDescription>
                          确定要删除任务「{task.title}」吗？此操作无法撤销，相关的提交记录也会被删除。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(task.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          {deletingId === task.id ? '删除中...' : '确认删除'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {tasks.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">暂无任务</p>
              <Link href="/admin/tasks/new">
                <Button>创建第一个任务</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
