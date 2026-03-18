import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { Header } from '@/components/header'
import { prisma } from '@/lib/db'

export default async function HomePage() {
  const user = await currentUser()

  if (!user) {
    redirect('/login')
  }

  const pendingTasks = await prisma.task.count({
    where: { status: 'OPEN' },
  })

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">欢迎，{user.name}</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg border">
            <div className="text-3xl font-bold text-primary">{pendingTasks}</div>
            <div className="text-muted-foreground">进行中的任务</div>
          </div>

          {user.role === 'MEMBER' && (
            <a href="/my/tasks" className="bg-white p-6 rounded-lg border hover:border-primary transition-colors">
              <div className="font-semibold">查看我的任务</div>
              <div className="text-sm text-muted-foreground">提交思想汇报</div>
            </a>
          )}

          {user.role === 'ADMIN' && (
            <a href="/admin/tasks" className="bg-white p-6 rounded-lg border hover:border-primary transition-colors">
              <div className="font-semibold">任务管理</div>
              <div className="text-sm text-muted-foreground">创建和管理收集任务</div>
            </a>
          )}
        </div>
      </main>
    </>
  )
}
