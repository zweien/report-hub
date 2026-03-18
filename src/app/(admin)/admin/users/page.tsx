import { requireAdmin } from '@/lib/auth'
import { prisma } from '@/lib/db'
import { UsersPageClient } from './client'

// 用户数据类型
export type UserData = {
  id: number
  username: string
  name: string
  role: 'ADMIN' | 'MEMBER'
  isActive: boolean
}

// 服务端组件：获取数据并渲染
export default async function UsersPage() {
  await requireAdmin()

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      username: true,
      name: true,
      role: true,
      isActive: true,
    },
  })

  return <UsersPageClient users={users as UserData[]} />
}
