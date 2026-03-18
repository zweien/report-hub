import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  await requireAdmin()

  const members = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true, name: true, username: true },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(members)
}
