/**
 * 数据迁移脚本：为现有任务创建分配记录
 *
 * 运行方式：npx ts-node prisma/migrate-tasks.ts
 *
 * 此脚本会将所有现有任务分配给当前活跃的成员，
 * 以保持与原有行为的一致性（所有活跃成员都能看到所有任务）。
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始迁移任务分配数据...')

  // 获取所有活跃成员
  const activeMembers = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true },
  })

  console.log(`找到 ${activeMembers.length} 个活跃成员`)

  if (activeMembers.length === 0) {
    console.log('没有活跃成员，跳过迁移')
    return
  }

  // 获取所有任务
  const tasks = await prisma.task.findMany({
    select: { id: true },
  })

  console.log(`找到 ${tasks.length} 个任务`)

  if (tasks.length === 0) {
    console.log('没有任务，跳过迁移')
    return
  }

  // 准备批量插入数据
  const assignments = []
  for (const task of tasks) {
    for (const member of activeMembers) {
      assignments.push({
        taskId: task.id,
        userId: member.id,
      })
    }
  }

  console.log(`准备创建 ${assignments.length} 条分配记录...`)

  // 批量创建分配记录（忽略重复）
  let created = 0
  for (const assignment of assignments) {
    try {
      await prisma.taskAssignment.create({
        data: assignment,
      })
      created++
    } catch {
      // 忽略重复记录错误
    }
  }

  console.log(`成功创建 ${created} 条分配记录`)
  console.log('迁移完成！')
}

main()
  .catch((e) => {
    console.error('迁移失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
