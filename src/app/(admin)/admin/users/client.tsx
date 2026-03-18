'use client'

import { useActionState, useState, useEffect } from 'react'
import {
  createUserAction,
  toggleUserActiveAction,
  resetPasswordAction,
  type UserState,
  type ResetPasswordState,
} from '@/app/actions/user'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import type { UserData } from './page'

// 重置密码对话框组件
function ResetPasswordDialog({ userId, userName }: { userId: number; userName: string }) {
  const [open, setOpen] = useState(false)
  const [state, formAction, isPending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    {}
  )

  // 成功后自动关闭对话框
  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => setOpen(false), 1500)
      return () => clearTimeout(timer)
    }
  }, [state?.success])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          重置密码
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>重置密码</DialogTitle>
          <DialogDescription>为用户「{userName}」设置新密码</DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <input type="hidden" name="userId" value={userId} />
          <div className="space-y-4 py-4">
            {state?.error && (
              <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">{state.error}</div>
            )}
            {state?.success && (
              <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">密码修改成功！</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="newPassword">新密码</Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                placeholder="请输入新密码（至少6位）"
                required
                minLength={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? '修改中...' : '确认修改'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// 用户列表组件
function UserList({ users }: { users: UserData[] }) {
  return (
    <div className="space-y-2">
      {users.map((user) => (
        <div key={user.id} className="flex justify-between items-center p-4 border rounded-lg">
          <div>
            <div className="font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">
              {user.username} · {user.role === 'ADMIN' ? '管理员' : '成员'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={user.isActive ? 'success' : 'secondary'}>
              {user.isActive ? '正常' : '已禁用'}
            </Badge>
            <ResetPasswordDialog userId={user.id} userName={user.name} />
            <form action={toggleUserActiveAction}>
              <input type="hidden" name="userId" value={user.id} />
              <Button type="submit" variant="outline" size="sm">
                {user.isActive ? '禁用' : '启用'}
              </Button>
            </form>
          </div>
        </div>
      ))}
      {users.length === 0 && (
        <div className="text-center text-muted-foreground py-8">暂无用户</div>
      )}
    </div>
  )
}

// 创建用户表单组件
function CreateUserForm() {
  const [state, formAction, isPending] = useActionState<UserState, FormData>(
    createUserAction,
    {}
  )

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>添加用户</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state?.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md" role="alert">
              {state.error}
            </div>
          )}
          {state?.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md" role="alert">
              用户创建成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input id="username" name="username" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">姓名</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">初始密码</Label>
            <Input id="password" name="password" type="password" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">角色</Label>
            <select
              id="role"
              name="role"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="MEMBER">成员</option>
              <option value="ADMIN">管理员</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? '创建中...' : '创建用户'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

// 客户端页面组件
export function UsersPageClient({ users }: { users: UserData[] }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">用户管理</h1>
      <CreateUserForm />
      <Card>
        <CardHeader>
          <CardTitle>用户列表</CardTitle>
        </CardHeader>
        <CardContent>
          <UserList users={users} />
        </CardContent>
      </Card>
    </div>
  )
}
