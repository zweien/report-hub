'use server'

import { redirect } from 'next/navigation'
import { login, logout } from '@/lib/auth'
import { z } from 'zod'

const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
})

export type LoginState = {
  error?: string
  success?: boolean
}

export async function loginAction(
  _prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const validated = loginSchema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  const user = await login(validated.data.username, validated.data.password)

  if (!user) {
    return { error: '用户名或密码错误' }
  }

  redirect('/')
}

export async function logoutAction(): Promise<void> {
  await logout()
  redirect('/login')
}
