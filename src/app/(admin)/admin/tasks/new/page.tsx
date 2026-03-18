'use client'

import { useActionState } from 'react'
import { createTaskAction, type TaskState } from '@/app/actions/task'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function NewTaskPage() {
  const [state, formAction, isPending] = useActionState<TaskState, FormData>(
    createTaskAction,
    {}
  )

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>新建收集任务</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="title">任务标题 *</Label>
            <Input id="title" name="title" placeholder="请输入任务标题" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">任务描述</Label>
            <textarea
              id="description"
              name="description"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入任务描述（可选）"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deadline">截止时间</Label>
            <Input id="deadline" name="deadline" type="datetime-local" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '创建中...' : '创建任务'}
            </Button>
            <a href="/admin/tasks">
              <Button type="button" variant="outline">取消</Button>
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
