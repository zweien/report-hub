import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { logoutAction } from '@/app/actions/auth'
import { currentUser } from '@/lib/auth'

export async function Header() {
  const user = await currentUser()

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-primary">
          思想汇报收集系统
        </Link>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user.name} ({user.role === 'ADMIN' ? '管理员' : '成员'})
            </span>
            <nav className="flex items-center gap-4">
              {user.role === 'ADMIN' && (
                <Link href="/admin/tasks" className="text-sm hover:text-primary">
                  任务管理
                </Link>
              )}
              <Link href="/my/tasks" className="text-sm hover:text-primary">
                我的任务
              </Link>
              <form action={logoutAction}>
                <Button type="submit" variant="ghost" size="sm">
                  退出
                </Button>
              </form>
            </nav>
          </div>
        ) : (
          <Link href="/login">
            <Button variant="outline" size="sm">登录</Button>
          </Link>
        )}
      </div>
    </header>
  )
}
