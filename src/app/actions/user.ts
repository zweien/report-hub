'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { z } from 'zod'
import bcrypt from 'bcryptjs'

const createUserSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  name: z.string().min(1, '请输入姓名'),
  password: z.string().min(6, '密码至少6位'),
  role: z.enum(['ADMIN', 'MEMBER']),
})

export type UserState = { error?: string; success?: boolean }

export async function createUserAction(
  _prevState: UserState,
  formData: FormData
): Promise<UserState> {
  await requireAdmin()

  const validated = createUserSchema.safeParse({
    username: formData.get('username'),
    name: formData.get('name'),
    password: formData.get('password'),
    role: formData.get('role'),
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  const existing = await prisma.user.findUnique({
    where: { username: validated.data.username },
  })

  if (existing) {
    return { error: '用户名已存在' }
  }

  const passwordHash = await bcrypt.hash(validated.data.password, 10)

  await prisma.user.create({
    data: {
      username: validated.data.username,
      name: validated.data.name,
      passwordHash,
      role: validated.data.role,
    },
  })

  revalidatePath('/admin/users')
  return { success: true }
}

export async function toggleUserActiveAction(formData: FormData): Promise<void> {
  await requireAdmin()

  const userId = parseInt(formData.get('userId') as string)
  if (isNaN(userId)) return

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return

  const admin = await requireAdmin()
  if (admin.id === userId) return

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
  })

  revalidatePath('/admin/users')
}

export type ResetPasswordState = { error?: string; success?: boolean }

export async function resetPasswordAction(
  _prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  await requireAdmin()

  const userId = parseInt(formData.get('userId') as string)
  const newPassword = formData.get('newPassword') as string

  if (isNaN(userId)) {
    return { error: '用户ID无效' }
  }

  if (!newPassword || newPassword.length < 6) {
    return { error: '密码至少6位' }
  }

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) {
    return { error: '用户不存在' }
  }

  const passwordHash = await bcrypt.hash(newPassword, 10)

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  })

  return { success: true }
}
