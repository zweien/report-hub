import { Role, TaskStatus } from '@prisma/client'

export type { Role, TaskStatus }

export interface SessionUser {
  id: number
  username: string
  name: string
  role: Role
}
