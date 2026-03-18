import 'server-only'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { Role, SessionUser } from '@/types'
import { createSession, deleteSession, getSession } from '@/lib/session'

export async function login(username: string, password: string): Promise<SessionUser | null> {
  const user = await prisma.user.findUnique({
    where: { username, isActive: true },
  })

  if (!user) return null

  const isValid = await bcrypt.compare(password, user.passwordHash)
  if (!isValid) return null

  const sessionUser: SessionUser = {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role as Role,
  }

  await createSession(sessionUser)
  return sessionUser
}

export async function logout(): Promise<void> {
  await deleteSession()
}

export async function currentUser(): Promise<SessionUser | null> {
  return getSession()
}

export async function requireAuth(): Promise<SessionUser> {
  const user = await getSession()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth()
  if (user.role !== 'ADMIN') {
    throw new Error('Forbidden')
  }
  return user
}
