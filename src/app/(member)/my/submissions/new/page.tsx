'use client'

import { use, useActionState } from 'react'
import { submitDocxAction, type SubmissionState } from '@/app/actions/submission'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function NewSubmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>
}) {
  const params = use(searchParams)
  const taskId = parseInt(params.taskId || '0')

  const [state, formAction, isPending] = useActionState<SubmissionState, FormData>(
    (prevState, formData) => submitDocxAction(taskId, prevState, formData),
    {}
  )

  if (!taskId) {
    return <div className="text-center text-muted-foreground py-12">缺少任务参数</div>
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>提交文档</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          {state.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
              提交成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="file">选择文档 (.docx)</Label>
            <Input
              id="file"
              name="file"
              type="file"
              accept=".docx"
              required
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '提交中...' : '提交'}
            </Button>
            <a href="/my/tasks">
              <Button type="button" variant="outline">返回</Button>
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
