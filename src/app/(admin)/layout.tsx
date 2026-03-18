import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { Header } from '@/components/header'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()

  if (!user || user.role !== 'ADMIN') {
    redirect('/')
  }

  return (
    <>
      <Header />
      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] border-r bg-gray-50 p-4">
          <nav className="space-y-2">
            <a href="/admin/tasks" className="block px-4 py-2 rounded hover:bg-white">
              任务管理
            </a>
            <a href="/admin/users" className="block px-4 py-2 rounded hover:bg-white">
              用户管理
            </a>
          </nav>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </>
  )
}
