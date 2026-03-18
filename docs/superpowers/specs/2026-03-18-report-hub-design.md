# Report Hub - 思想汇报文档收集系统设计文档

> 创建日期: 2026-03-18

## 一、项目概述

### 1.1 项目背景

开发一个 B/S 架构的应用，用于收集团队人员的思想汇报文档（Word 格式）。

### 1.2 目标用户

- 团队规模: 5-20 人
- 角色: 管理员、普通成员
- 部署环境: 内网

### 1.3 核心功能

- 管理员发起收集任务（含截止时间、任务描述）
- 成员上传 Word 文档、支持重复提交覆盖
- 文档在线预览 + 内容提取搜索
- 提交统计看板（已交/未交/时间）
- 管理员评价反馈
- 系统内通知
- 预留 IM API 扩展

---

## 二、系统架构

```
┌─────────────────────────────────────────────────────────┐
│                  Next.js 15 App Router                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │ Server      │  │ Server      │  │ Client      │     │
│  │ Components  │  │ Actions     │  │ Components  │     │
│  │ (页面渲染)   │  │ (数据变更)   │  │ (交互)      │     │
│  └─────────────┘  └─────────────┘  └─────────────┘     │
├─────────────────────────────────────────────────────────┤
│  middleware.ts (路由保护 + 认证检查)                      │
├─────────────────────────────────────────────────────────┤
│  Prisma ORM + SQLite                                    │
│  lib/db.ts (数据库客户端)                                │
│  lib/auth.ts (认证逻辑)                                  │
│  lib/session.ts (会话管理)                               │
└─────────────────────────────────────────────────────────┘
```

### 2.1 关键设计点

- 单体应用，内网部署简单
- 文件与数据库分离存储
- 预留 NotificationService 接口，便于后续对接 IM

---

## 三、角色权限

### 3.1 用户角色

| 功能 | 管理员 | 普通成员 |
|------|:------:|:--------:|
| 发起/关闭收集任务 | ✅ | ❌ |
| 上传文档 | ❌ | ✅ |
| 查看自己的提交 | ❌ | ✅ |
| 查看所有提交/统计 | ✅ | ❌ |
| 评价反馈 | ✅ | ❌ |
| 管理用户 | ✅ | ❌ |

---

## 四、数据模型

### 4.1 ER 图

```
┌──────────────────┐       ┌──────────────────┐
│      User        │       │      Task        │
├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │
│ username         │       │ title            │
│ password_hash    │       │ description      │
│ name             │       │ deadline         │
│ role (admin/user)│       │ created_by (FK)──┼──→ User
│ created_at       │       │ created_at       │
│ is_active        │       │ status (open/closed)
└──────────────────┘       └────────┬─────────┘
                                    │
         ┌──────────────────────────┼──────────────────────────┐
         │                          │                          │
         ▼                          ▼                          ▼
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│   Submission     │       │     Feedback     │       │   Notification   │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ id (PK)          │       │ id (PK)          │       │ id (PK)          │
│ task_id (FK)─────┼──→Task │ submission_id(FK)┼──→Sub │ user_id (FK)─────┼──→User
│ user_id (FK)─────┼──→User │ admin_id (FK)────┼──→User│ title            │
│ file_path        │       │ content          │       │ content          │
│ content_text     │       │ rating (1-5)     │       │ is_read          │
│ submitted_at     │       │ created_at       │       │ created_at       │
│ version          │       │                  │       │ link (跳转地址)   │
└──────────────────┘       └──────────────────┘       └──────────────────┘
```

### 4.2 Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

model User {
  id           Int        @id @default(autoincrement())
  username     String     @unique
  passwordHash String
  name         String
  role         Role       @default(MEMBER)
  isActive     Boolean    @default(true)
  createdAt    DateTime   @default(now())

  createdTasks    Task[]        @relation("TaskCreator")
  submissions     Submission[]
  givenFeedbacks  Feedback[]
  notifications   Notification[]

  @@index([role])
}

model Task {
  id          Int       @id @default(autoincrement())
  title       String
  description String?
  deadline    DateTime?
  status      TaskStatus @default(OPEN)
  createdBy   User      @relation("TaskCreator", fields: [createdById], references: [id])
  createdById Int
  createdAt   DateTime  @default(now())
  closedAt    DateTime?

  submissions Submission[]

  @@index([status])
  @@index([createdById])
}

model Submission {
  id          Int      @id @default(autoincrement())
  task        Task     @relation(fields: [taskId], references: [id], onDelete: Cascade)
  taskId      Int
  user        User     @relation(fields: [userId], references: [id])
  userId      Int
  filePath    String
  contentText String?
  version     Int      @default(1)
  submittedAt DateTime @default(now())

  feedback Feedback?

  @@unique([taskId, userId])
  @@index([taskId])
  @@index([userId])
}

model Feedback {
  id           Int        @id @default(autoincrement())
  submission   Submission @relation(fields: [submissionId], references: [id], onDelete: Cascade)
  submissionId Int       @unique
  admin        User      @relation(fields: [adminId], references: [id])
  adminId      Int
  content      String?
  rating       Int?
  createdAt    DateTime  @default(now())

  @@index([adminId])
}

model Notification {
  id        Int      @id @default(autoincrement())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    Int
  title     String
  content   String?
  link      String?
  isRead    Boolean  @default(false)
  createdAt DateTime @default(now())

  @@index([userId, isRead])
}

enum Role {
  ADMIN
  MEMBER
}

enum TaskStatus {
  OPEN
  CLOSED
}
```

---

## 五、技术选型

### 5.1 核心依赖

| 用途 | 库 | 说明 |
|------|-----|------|
| 框架 | `next@15` | App Router、Server Components |
| 数据库 ORM | `prisma` + `@prisma/client` | 类型安全、自动迁移 |
| 认证 | 自定义 + `jose` | JWT 会话、中间件保护 |
| 表单验证 | `zod` + `react-hook-form` | 类型安全校验 |
| UI 框架 | `tailwindcss` + `shadcn/ui` | 现代化组件库 |
| 文档处理 | `mammoth` | docx 转 HTML 预览 |
| 文件上传 | 原生 FormData + Server Actions | 无需额外库 |

### 5.2 项目结构

```
report-hub/
├── src/
│   ├── app/                    # App Router 路由
│   │   ├── (auth)/             # 认证路由组
│   │   │   └── login/page.tsx
│   │   ├── (admin)/            # 管理员路由组
│   │   │   ├── admin/tasks/
│   │   │   └── admin/users/
│   │   ├── (member)/           # 成员路由组
│   │   │   ├── my/tasks/
│   │   │   └── my/submissions/
│   │   ├── actions/            # Server Actions
│   │   │   ├── auth.ts
│   │   │   ├── task.ts
│   │   │   └── submission.ts
│   │   ├── api/                # API Routes (预留 IM)
│   │   ├── layout.tsx
│   │   └── page.tsx            # 首页仪表盘
│   ├── components/             # React 组件
│   │   └── ui/                 # shadcn/ui 组件
│   ├── lib/
│   │   ├── db.ts               # Prisma 客户端
│   │   ├── auth.ts             # 认证逻辑
│   │   ├── session.ts          # JWT 会话
│   │   └── docx.ts             # 文档处理
│   └── types/                  # TypeScript 类型
├── prisma/
│   └── schema.prisma           # 数据库模型
├── uploads/                    # 上传文件存储
├── middleware.ts               # 路由保护
└── next.config.ts
```

---

## 六、页面规划

### 6.1 公共页面

- `/login` — 登录页
- `/` — 首页仪表盘（待办任务、通知概览）

### 6.2 管理员页面

- `/admin/tasks` — 任务列表（创建/编辑/关闭）
- `/admin/tasks/[id]` — 任务详情 + 提交统计
- `/admin/tasks/[id]/submissions` — 查看所有提交
- `/admin/submissions/[id]/feedback` — 评价反馈
- `/admin/users` — 用户管理

### 6.3 成员页面

- `/my/tasks` — 我的待办任务
- `/my/submissions` — 我的提交记录
- `/my/submissions/new?task=[id]` — 提交/修改文档
- `/notifications` — 通知列表

### 6.4 API 预留

- `/api/notify` — 通知发送接口（供 IM 回调或推送）

---

## 七、部署方案

### 7.1 本地开发

```bash
# 安装依赖
npm install

# 初始化数据库
npx prisma generate
npx prisma db push

# 创建管理员账号（首次）
npx prisma db seed

# 启动开发服务器
npm run dev
```

### 7.2 生产部署（内网服务器）

**Systemd 服务配置:**

```ini
# /etc/systemd/system/report-hub.service
[Unit]
Description=Report Hub - 思想汇报收集系统
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/opt/report-hub
ExecStart=/usr/bin/node /opt/report-hub/node_modules/.bin/next start
Restart=on-failure
RestartSec=10
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

### 7.3 生产目录结构

```
/opt/report-hub/
├── .next/              # 构建产物
├── node_modules/
├── prisma/
│   └── dev.db          # SQLite 数据库
├── uploads/            # 上传文件
├── public/
├── package.json
└── .env                # 环境变量
```

### 7.4 环境变量

```env
DATABASE_URL="file:./prisma/dev.db"
SESSION_SECRET="your-256-bit-secret-key-here"
NEXT_PUBLIC_APP_URL="http://192.168.x.x:3000"
```

---

## 八、扩展计划

### 8.1 IM 对接（后续）

预留 `/api/notify` 接口，支持：
- 钉钉机器人
- 企业微信机器人
- 飞书机器人

### 8.2 可能的增强功能

- 邮件通知
- 文档模板下载
- 批量导出提交文档
- 数据统计图表
