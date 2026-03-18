'use client'

import { useActionState } from 'react'
import { createUserAction, toggleUserActiveAction, type UserState } from '@/app/actions/user'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { UserData } from './page'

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
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md" role="alert">
              {state.error}
            </div>
          )}
          {state.success && (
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
