'use client'

import { use, useActionState } from 'react'
import { createFeedbackAction, type FeedbackState } from '@/app/actions/feedback'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export default function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const submissionId = parseInt(id)

  if (isNaN(submissionId)) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>评价反馈</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md" role="alert">
            无效的提交ID
          </div>
        </CardContent>
      </Card>
    )
  }

  const [state, formAction, isPending] = useActionState<FeedbackState, FormData>(
    (prevState, formData) => createFeedbackAction(submissionId, prevState, formData),
    {}
  )

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>评价反馈</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md" role="alert">
              {state.error}
            </div>
          )}
          {state.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md" role="alert">
              保存成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="rating">评分 (1-5)</Label>
            <Input
              id="rating"
              name="rating"
              type="number"
              min="1"
              max="5"
              placeholder="1-5 分，可选"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">反馈内容</Label>
            <textarea
              id="content"
              name="content"
              className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入反馈内容（可选）"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '保存中...' : '保存反馈'}
            </Button>
            <Link href="/admin/tasks">
              <Button type="button" variant="outline">返回</Button>
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
