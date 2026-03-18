'use client'

import { useActionState, useEffect, useState } from 'react'
import { createTaskAction, type TaskState } from '@/app/actions/task'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'

interface Member {
  id: number
  name: string
  username: string
  role: 'ADMIN' | 'MEMBER'
}

export default function NewTaskPage() {
  const [state, formAction, isPending] = useActionState<TaskState, FormData>(
    createTaskAction,
    {}
  )
  const [members, setMembers] = useState<Member[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchMembers() {
      try {
        const res = await fetch('/api/members')
        if (res.ok) {
          const data = await res.json()
          setMembers(data)
          // 默认全选
          setSelectedIds(data.map((m: Member) => m.id))
        }
      } catch {
        console.error('Failed to fetch members')
      } finally {
        setLoading(false)
      }
    }
    fetchMembers()
  }, [])

  const toggleMember = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    )
  }

  const toggleAll = () => {
    if (selectedIds.length === members.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(members.map((m) => m.id))
    }
  }

  const handleSubmit = (formData: FormData) => {
    formData.set('memberIds', JSON.stringify(selectedIds))
    return formAction(formData)
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>新建收集任务</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleSubmit} className="space-y-4">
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
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>选择成员 *</Label>
              <button
                type="button"
                onClick={toggleAll}
                className="text-sm text-primary hover:underline"
              >
                {selectedIds.length === members.length ? '取消全选' : '全选'}
              </button>
            </div>
            {loading ? (
              <div className="text-sm text-muted-foreground">加载中...</div>
            ) : members.length === 0 ? (
              <div className="text-sm text-muted-foreground">暂无活跃成员</div>
            ) : (
              <div className="border rounded-md p-3 space-y-2">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {members.map((member) => (
                    <Checkbox
                      key={member.id}
                      label={
                        <span className="flex items-center gap-1">
                          {member.name}
                          {member.role === 'ADMIN' && (
                            <span className="text-xs text-blue-600">(管理员)</span>
                          )}
                        </span>
                      }
                      checked={selectedIds.includes(member.id)}
                      onChange={() => toggleMember(member.id)}
                    />
                  ))}
                </div>
                <div className="text-sm text-muted-foreground pt-2 border-t">
                  已选择 {selectedIds.length} 人
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending || selectedIds.length === 0}>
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
