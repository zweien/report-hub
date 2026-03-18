# Report Hub 实现计划

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 B/S 架构的思想汇报文档收集系统，支持任务发起、文档上传、在线预览、统计反馈。

**Architecture:** Next.js 15 App Router 单体应用，使用 Server Components 渲染、Server Actions 处理数据变更、Prisma ORM 操作 SQLite 数据库、自定义 JWT 会话认证。

**Tech Stack:** Next.js 15, Prisma, SQLite, Tailwind CSS, shadcn/ui, jose (JWT), bcryptjs, mammoth (docx 预览)

---

## 文件结构总览

```
report-hub/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── globals.css
│   │   ├── (auth)/login/page.tsx
│   │   ├── (admin)/
│   │   │   ├── layout.tsx
│   │   │   └── admin/tasks/page.tsx
│   │   ├── (member)/
│   │   │   ├── layout.tsx
│   │   │   └── my/tasks/page.tsx
│   │   └── actions/
│   │       ├── auth.ts
│   │       ├── task.ts
│   │       └── submission.ts
│   ├── components/ui/
│   ├── lib/
│   │   ├── db.ts
│   │   ├── session.ts
│   │   ├── auth.ts
│   │   └── docx.ts
│   └── types/index.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── uploads/
├── middleware.ts
└── package.json
```

---

## Chunk 1: 项目初始化与基础设施

### Task 1.1: 初始化 Next.js 项目

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `tailwind.config.ts`
- Create: `postcss.config.mjs`
- Create: `src/app/globals.css`
- Create: `.env`
- Create: `.gitignore`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "report-hub",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:generate": "prisma generate",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "next": "^15.2.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "@prisma/client": "^6.4.0",
    "jose": "^6.0.0",
    "zod": "^3.24.0",
    "bcryptjs": "^3.0.0",
    "mammoth": "^1.8.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^3.0.0",
    "class-variance-authority": "^0.7.0",
    "lucide-react": "^0.475.0",
    "@radix-ui/react-slot": "^1.1.0",
    "@radix-ui/react-avatar": "^1.1.0"
  },
  "devDependencies": {
    "typescript": "^5.7.0",
    "@types/node": "^22.13.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@types/bcryptjs": "^2.4.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.5.0",
    "autoprefixer": "^10.4.0",
    "prisma": "^6.4.0",
    "tsx": "^4.19.0",
    "eslint": "^9.0.0",
    "eslint-config-next": "^15.2.0"
  }
}
```

- [ ] **Step 2: 创建 next.config.ts**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {}

export default nextConfig
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: 创建 tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 5: 创建 postcss.config.mjs**

```javascript
const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}

export default config
```

- [ ] **Step 6: 创建 src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

- [ ] **Step 7: 创建 .env**

```env
DATABASE_URL="file:./prisma/dev.db"
SESSION_SECRET="change-this-to-a-256-bit-secret-key-in-production"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

- [ ] **Step 8: 创建 .gitignore**

```gitignore
/node_modules
/.next/
/out/
/build
.DS_Store
*.pem
npm-debug.log*
.env*.local
.vercel
*.tsbuildinfo
next-env.d.ts
/prisma/dev.db
/prisma/dev.db-journal
/uploads/*
!/uploads/.gitkeep
```

- [ ] **Step 9: 安装依赖并创建 uploads 目录**

```bash
cd /home/z/report-hub && npm install
mkdir -p /home/z/report-hub/uploads && touch /home/z/report-hub/uploads/.gitkeep
```

- [ ] **Step 10: 提交**

```bash
git add -A && git commit -m "chore: initialize Next.js project with Tailwind CSS"
```

---

### Task 1.2: 配置 Prisma 数据库

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `src/lib/db.ts`

- [ ] **Step 1: 创建 prisma/schema.prisma**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           Int        @id @default(autoincrement())
  username     String     @unique
  passwordHash String
  name         String
  role         Role       @default(MEMBER)
  isActive     Boolean    @default(true)
  createdAt    DateTime   @default(now())

  createdTasks   Task[]        @relation("TaskCreator")
  submissions    Submission[]
  givenFeedbacks Feedback[]
  notifications  Notification[]

  @@index([role])
}

model Task {
  id          Int        @id @default(autoincrement())
  title       String
  description String?
  deadline    DateTime?
  status      TaskStatus @default(OPEN)
  createdBy   User       @relation("TaskCreator", fields: [createdById], references: [id])
  createdById Int
  createdAt   DateTime   @default(now())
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

- [ ] **Step 2: 创建 src/lib/db.ts**

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 3: 创建 prisma/seed.ts**

```typescript
import { PrismaClient, Role } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const adminPasswordHash = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      passwordHash: adminPasswordHash,
      name: '系统管理员',
      role: Role.ADMIN,
    },
  })

  const memberPasswordHash = await bcrypt.hash('member123', 10)
  await prisma.user.upsert({
    where: { username: 'member1' },
    update: {},
    create: {
      username: 'member1',
      passwordHash: memberPasswordHash,
      name: '测试成员',
      role: Role.MEMBER,
    },
  })

  console.log('Seed completed')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

- [ ] **Step 4: 初始化数据库**

```bash
cd /home/z/report-hub && npx prisma generate && npx prisma db push && npm run db:seed
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add Prisma schema and database setup"
```

---

### Task 1.2.1: 创建通知工具函数

**Files:**
- Create: `src/lib/notification.ts`

- [ ] **Step 1: 创建 src/lib/notification.ts**

```typescript
import { prisma } from '@/lib/db'

export async function createNotification(params: {
  userId: number
  title: string
  content?: string
  link?: string
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      content: params.content || null,
      link: params.link || null,
    },
  })
}

export async function notifyAllMembers(params: {
  title: string
  content?: string
  link?: string
}) {
  const members = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true },
  })

  const notifications = members.map((m) => ({
    userId: m.id,
    title: params.title,
    content: params.content || null,
    link: params.link || null,
  }))

  if (notifications.length > 0) {
    await prisma.notification.createMany({ data: notifications })
  }
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add notification utilities"
```

---

### Task 1.3: 创建基础 UI 组件

**Files:**
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/input.tsx`
- Create: `src/components/ui/card.tsx`
- Create: `src/components/ui/label.tsx`
- Create: `src/components/ui/badge.tsx`

- [ ] **Step 1: 创建 src/lib/utils.ts**

```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null): string {
  if (!date) return '-'
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
```

- [ ] **Step 2: 创建 src/components/ui/button.tsx**

```typescript
import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input hover:bg-accent',
        ghost: 'hover:bg-accent',
        link: 'underline-offset-4 hover:underline text-primary',
      },
      size: {
        default: 'h-10 py-2 px-4',
        sm: 'h-9 px-3',
        lg: 'h-11 px-8',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
```

- [ ] **Step 3: 创建 src/components/ui/input.tsx**

```typescript
import * as React from 'react'
import { cn } from '@/lib/utils'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'

export { Input }
```

- [ ] **Step 4: 创建 src/components/ui/card.tsx**

```typescript
import * as React from 'react'
import { cn } from '@/lib/utils'

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('rounded-lg border bg-card shadow-sm', className)} {...props} />
  )
)
Card.displayName = 'Card'

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />
  )
)
CardHeader.displayName = 'CardHeader'

const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn('text-lg font-semibold', className)} {...props} />
  )
)
CardTitle.displayName = 'CardTitle'

const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('p-6 pt-0', className)} {...props} />
  )
)
CardContent.displayName = 'CardContent'

export { Card, CardHeader, CardTitle, CardContent }
```

- [ ] **Step 5: 创建 src/components/ui/label.tsx**

```typescript
import * as React from 'react'
import { cn } from '@/lib/utils'

const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => {
    return (
      <label
        ref={ref}
        className={cn('text-sm font-medium leading-none peer-disabled:opacity-70', className)}
        {...props}
      />
    )
  }
)
Label.displayName = 'Label'

export { Label }
```

- [ ] **Step 6: 创建 src/components/ui/badge.tsx**

```typescript
import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground',
        secondary: 'bg-secondary text-secondary-foreground',
        success: 'bg-green-500 text-white',
        warning: 'bg-yellow-500 text-white',
        destructive: 'bg-destructive text-destructive-foreground',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge }
```

- [ ] **Step 7: 提交**

```bash
git add -A && git commit -m "feat: add base UI components"
```

---

## Chunk 2: 认证系统

### Task 2.1: 实现 JWT 会话管理

**Files:**
- Create: `src/lib/session.ts`
- Create: `src/lib/auth.ts`
- Create: `src/types/index.ts`

- [ ] **Step 1: 创建 src/types/index.ts**

```typescript
import { Role, TaskStatus } from '@prisma/client'

export type { Role, TaskStatus }

export interface SessionUser {
  id: number
  username: string
  name: string
  role: Role
}
```

- [ ] **Step 2: 创建 src/lib/session.ts**

```typescript
import { jwtVerify, SignJWT } from 'jose'
import { cookies } from 'next/headers'
import { SessionUser } from '@/types'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

export async function encrypt(payload: SessionUser): Promise<string> {
  return new SignJWT(payload as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(encodedKey)
}

export async function decrypt(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload as unknown as SessionUser
  } catch {
    return null
  }
}

export async function createSession(user: SessionUser): Promise<void> {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const token = await encrypt(user)
  const cookieStore = await cookies()
  cookieStore.set('session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires,
    sameSite: 'lax',
    path: '/',
  })
}

export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('session')?.value
  return decrypt(token)
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete('session')
}
```

- [ ] **Step 3: 创建 src/lib/auth.ts**

```typescript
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
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add JWT session management"
```

---

### Task 2.2: 实现认证 Server Actions

**Files:**
- Create: `src/app/actions/auth.ts`

- [ ] **Step 1: 创建 src/app/actions/auth.ts**

```typescript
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
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add auth server actions"
```

---

### Task 2.3: 实现登录页面

**Files:**
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/layout.tsx`

- [ ] **Step 1: 创建 src/app/(auth)/layout.tsx**

```typescript
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      {children}
    </div>
  )
}
```

- [ ] **Step 2: 创建 src/app/(auth)/login/page.tsx**

```typescript
'use client'

import { useActionState } from 'react'
import { loginAction, type LoginState } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginAction,
    {}
  )

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-center">思想汇报收集系统</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input
              id="username"
              name="username"
              type="text"
              placeholder="请输入用户名"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">密码</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="请输入密码"
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? '登录中...' : '登录'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3: 提交**

```bash
git add -A && git commit -m "feat: add login page"
```

---

### Task 2.4: 实现路由保护中间件

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: 创建 middleware.ts**

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

async function verifySession(token: string | undefined) {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, encodedKey, { algorithms: ['HS256'] })
    return payload
  } catch {
    return null
  }
}

const protectedRoutes = ['/admin', '/my', '/notifications']
const authRoutes = ['/login']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get('session')?.value
  const session = await verifySession(token)

  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route))

  // 未登录访问受保护路由，重定向到登录页
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 已登录访问登录页，重定向到首页
  if (isAuthRoute && session) {
    return NextResponse.redirect(new URL('/', request.url))
  }

  // 管理员路由权限检查
  if (pathname.startsWith('/admin') && session?.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|uploads).*)'],
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add middleware for route protection"
```

---

## Chunk 3: 任务管理（管理员）

### Task 3.1: 创建布局和首页

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `src/components/header.tsx`

- [ ] **Step 1: 创建 src/app/layout.tsx**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '思想汇报收集系统',
  description: '收集团队思想汇报文档',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: 创建 src/components/header.tsx**

```typescript
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { logoutAction } from '@/app/actions/auth'
import { currentUser } from '@/lib/auth'

export async function Header() {
  const user = await currentUser()

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-primary">
          思想汇报收集系统
        </Link>
        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {user.name} ({user.role === 'ADMIN' ? '管理员' : '成员'})
            </span>
            <nav className="flex items-center gap-4">
              {user.role === 'ADMIN' && (
                <Link href="/admin/tasks" className="text-sm hover:text-primary">
                  任务管理
                </Link>
              )}
              <Link href="/my/tasks" className="text-sm hover:text-primary">
                我的任务
              </Link>
              <form action={logoutAction}>
                <Button type="submit" variant="ghost" size="sm">
                  退出
                </Button>
              </form>
            </nav>
          </div>
        ) : (
          <Link href="/login">
            <Button variant="outline" size="sm">登录</Button>
          </Link>
        )}
      </div>
    </header>
  )
}
```

- [ ] **Step 3: 创建 src/app/page.tsx**

```typescript
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { Header } from '@/components/header'
import { prisma } from '@/lib/db'

export default async function HomePage() {
  const user = await currentUser()

  if (!user) {
    redirect('/login')
  }

  // 获取待办任务数量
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
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add root layout and home page"
```

---

### Task 3.2: 实现任务 Server Actions

**Files:**
- Create: `src/app/actions/task.ts`

- [ ] **Step 1: 创建 src/app/actions/task.ts**

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { notifyAllMembers } from '@/lib/notification'
import { z } from 'zod'

const createTaskSchema = z.object({
  title: z.string().min(1, '请输入任务标题'),
  description: z.string().optional(),
  deadline: z.string().optional(),
})

export type TaskState = { error?: string; success?: boolean }

export async function createTaskAction(
  _prevState: TaskState,
  formData: FormData
): Promise<TaskState> {
  const admin = await requireAdmin()

  const validated = createTaskSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    deadline: formData.get('deadline'),
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  const task = await prisma.task.create({
    data: {
      title: validated.data.title,
      description: validated.data.description || null,
      deadline: validated.data.deadline ? new Date(validated.data.deadline) : null,
      createdById: admin.id,
    },
  })

  // 发送通知给所有成员
  await notifyAllMembers({
    title: `新任务: ${task.title}`,
    content: validated.data.description || '请及时提交思想汇报',
    link: `/my/tasks`,
  })

  revalidatePath('/admin/tasks')
  redirect('/admin/tasks')
}

export async function closeTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.update({
    where: { id: taskId },
    data: { status: 'CLOSED', closedAt: new Date() },
  })

  revalidatePath('/admin/tasks')
}

export async function reopenTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.update({
    where: { id: taskId },
    data: { status: 'OPEN', closedAt: null },
  })

  revalidatePath('/admin/tasks')
}

export async function deleteTaskAction(taskId: number): Promise<void> {
  await requireAdmin()

  await prisma.task.delete({ where: { id: taskId } })

  revalidatePath('/admin/tasks')
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add task server actions"
```

---

### Task 3.3: 实现任务管理页面

**Files:**
- Create: `src/app/(admin)/layout.tsx`
- Create: `src/app/(admin)/admin/tasks/page.tsx`
- Create: `src/app/(admin)/admin/tasks/new/page.tsx`
- Create: `src/app/(admin)/admin/tasks/[id]/page.tsx`

- [ ] **Step 1: 创建 src/app/(admin)/layout.tsx**

```typescript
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
```

- [ ] **Step 2: 创建 src/app/(admin)/admin/tasks/page.tsx**

```typescript
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'
import { closeTaskAction, reopenTaskAction, deleteTaskAction } from '@/app/actions/task'

export default async function AdminTasksPage() {
  const tasks = await prisma.task.findMany({
    include: {
      creator: { select: { name: true } },
      _count: { select: { submissions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">任务管理</h1>
        <Link href="/admin/tasks/new">
          <Button>新建任务</Button>
        </Link>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <Card key={task.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Link href={`/admin/tasks/${task.id}`} className="font-semibold hover:text-primary">
                      {task.title}
                    </Link>
                    <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
                      {task.status === 'OPEN' ? '进行中' : '已关闭'}
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <div>创建人: {task.creator.name}</div>
                    <div>创建时间: {formatDate(task.createdAt)}</div>
                    <div>截止时间: {task.deadline ? formatDate(task.deadline) : '无'}</div>
                    <div>提交数: {task._count.submissions}</div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {task.status === 'OPEN' ? (
                    <form action={() => closeTaskAction(task.id)}>
                      <Button type="submit" variant="outline" size="sm">关闭</Button>
                    </form>
                  ) : (
                    <form action={() => reopenTaskAction(task.id)}>
                      <Button type="submit" variant="outline" size="sm">重新开放</Button>
                    </form>
                  )}
                  <form action={() => deleteTaskAction(task.id)}>
                    <Button type="submit" variant="destructive" size="sm">删除</Button>
                  </form>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无任务，点击上方按钮创建
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 src/app/(admin)/admin/tasks/new/page.tsx**

```typescript
'use client'

import { useActionState } from 'react'
import { createTaskAction, type TaskState } from '@/app/actions/task'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function NewTaskPage() {
  const [state, formAction, isPending] = useActionState<TaskState, FormData>(
    createTaskAction,
    {}
  )

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>新建收集任务</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="title">任务标题 *</Label>
            <Input id="title" name="title" placeholder="请输入任务标题" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">任务描述</Label>
            <textarea
              id="description"
              name="description"
              className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入任务描述（可选）"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="deadline">截止时间</Label>
            <Input id="deadline" name="deadline" type="datetime-local" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '创建中...' : '创建任务'}
            </Button>
            <a href="/admin/tasks">
              <Button type="button" variant="outline">取消</Button>
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 4: 创建 src/app/(admin)/admin/tasks/[id]/page.tsx**

```typescript
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const task = await prisma.task.findUnique({
    where: { id: parseInt(id) },
    include: {
      creator: { select: { name: true } },
      submissions: {
        include: { user: { select: { id: true, name: true, username: true } } },
      },
    },
  })

  if (!task) {
    notFound()
  }

  // 获取所有成员用于统计
  const allMembers = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true, name: true, username: true },
  })

  const submittedUserIds = new Set(task.submissions.map((s) => s.userId))
  const notSubmitted = allMembers.filter((m) => !submittedUserIds.has(m.id))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{task.title}</h1>
        <Badge variant={task.status === 'OPEN' ? 'success' : 'secondary'}>
          {task.status === 'OPEN' ? '进行中' : '已关闭'}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>任务信息</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div><span className="text-muted-foreground">描述：</span>{task.description || '无'}</div>
          <div><span className="text-muted-foreground">创建人：</span>{task.creator.name}</div>
          <div><span className="text-muted-foreground">创建时间：</span>{formatDate(task.createdAt)}</div>
          <div><span className="text-muted-foreground">截止时间：</span>{task.deadline ? formatDate(task.deadline) : '无'}</div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">已提交 ({task.submissions.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {task.submissions.map((s) => (
                <li key={s.id} className="flex justify-between items-center text-sm">
                  <span>{s.user.name}</span>
                  <span className="text-muted-foreground">{formatDate(s.submittedAt)}</span>
                </li>
              ))}
              {task.submissions.length === 0 && (
                <li className="text-muted-foreground">暂无提交</li>
              )}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">未提交 ({notSubmitted.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {notSubmitted.map((m) => (
                <li key={m.id} className="text-sm">{m.name}</li>
              ))}
              {notSubmitted.length === 0 && (
                <li className="text-muted-foreground">全部已提交</li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Link href="/admin/tasks">
        <Button variant="outline">返回列表</Button>
      </Link>
    </div>
  )
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add admin task management pages"
```

---

## Chunk 4: 文档提交（成员）

### Task 4.1: 实现文档处理工具

**Files:**
- Create: `src/lib/docx.ts`

- [ ] **Step 1: 创建 src/lib/docx.ts**

```typescript
import mammoth from 'mammoth'
import { writeFile, readFile } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

export async function saveDocxFile(
  file: File,
  taskId: number,
  userId: number,
  version: number
): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer())
  const filename = `task_${taskId}_user_${userId}_v${version}.docx`
  const filepath = path.join(UPLOAD_DIR, filename)
  await writeFile(filepath, buffer)
  return filename
}

export async function extractTextFromDocx(filename: string): Promise<string> {
  const filepath = path.join(UPLOAD_DIR, filename)
  const buffer = await readFile(filepath)
  const result = await mammoth.extractRawText({ buffer })
  return result.value
}

export async function docxToHtml(filename: string): Promise<string> {
  const filepath = path.join(UPLOAD_DIR, filename)
  const buffer = await readFile(filepath)
  const result = await mammoth.convertToHtml({ buffer })
  return result.value
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add docx processing utilities"
```

---

### Task 4.2: 实现提交 Server Actions

**Files:**
- Create: `src/app/actions/submission.ts`

- [ ] **Step 1: 创建 src/app/actions/submission.ts**

```typescript
'use server'

import { revalidatePath } from 'next/navigation'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { saveDocxFile, extractTextFromDocx } from '@/lib/docx'

export type SubmissionState = { error?: string; success?: boolean }

export async function submitDocxAction(
  taskId: number,
  _prevState: SubmissionState,
  formData: FormData
): Promise<SubmissionState> {
  const user = await requireAuth()

  const file = formData.get('file') as File | null
  if (!file) {
    return { error: '请选择文件' }
  }

  if (!file.name.endsWith('.docx')) {
    return { error: '只支持 .docx 格式文件' }
  }

  // 检查任务是否存在且开放
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    return { error: '任务不存在' }
  }

  if (task.status !== 'OPEN') {
    return { error: '任务已关闭' }
  }

  // 检查是否已有提交
  const existing = await prisma.submission.findUnique({
    where: { taskId_userId: { taskId, userId: user.id } },
  })

  const version = existing ? existing.version + 1 : 1

  // 保存文件
  const filename = await saveDocxFile(file, taskId, user.id, version)

  // 提取文本内容
  const contentText = await extractTextFromDocx(filename)

  // 创建或更新提交记录
  if (existing) {
    await prisma.submission.update({
      where: { id: existing.id },
      data: {
        filePath: filename,
        contentText,
        version,
        submittedAt: new Date(),
      },
    })
  } else {
    await prisma.submission.create({
      data: {
        taskId,
        userId: user.id,
        filePath: filename,
        contentText,
        version,
      },
    })
  }

  revalidatePath('/my/tasks')
  revalidatePath('/my/submissions')
  return { success: true }
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add submission server actions"
```

---

### Task 4.3: 实现成员任务页面

**Files:**
- Create: `src/app/(member)/layout.tsx`
- Create: `src/app/(member)/my/tasks/page.tsx`
- Create: `src/app/(member)/my/submissions/page.tsx`
- Create: `src/app/(member)/my/submissions/new/page.tsx`

- [ ] **Step 1: 创建 src/app/(member)/layout.tsx**

```typescript
import { redirect } from 'next/navigation'
import { currentUser } from '@/lib/auth'
import { Header } from '@/components/header'

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <>
      <Header />
      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] border-r bg-gray-50 p-4">
          <nav className="space-y-2">
            <a href="/my/tasks" className="block px-4 py-2 rounded hover:bg-white">
              我的任务
            </a>
            <a href="/my/submissions" className="block px-4 py-2 rounded hover:bg-white">
              我的提交
            </a>
          </nav>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </>
  )
}
```

- [ ] **Step 2: 创建 src/app/(member)/my/tasks/page.tsx**

```typescript
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function MyTasksPage() {
  const user = await currentUser()
  if (!user) return null

  const tasks = await prisma.task.findMany({
    where: { status: 'OPEN' },
    include: {
      submissions: {
        where: { userId: user.id },
        select: { id: true, submittedAt: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的任务</h1>

      <div className="space-y-4">
        {tasks.map((task) => {
          const submitted = task.submissions.length > 0
          return (
            <Card key={task.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">{task.title}</span>
                      <Badge variant={submitted ? 'success' : 'warning'}>
                        {submitted ? '已提交' : '未提交'}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {task.description && <div>{task.description}</div>}
                      <div>截止时间: {task.deadline ? formatDate(task.deadline) : '无'}</div>
                      {submitted && (
                        <div>提交时间: {formatDate(task.submissions[0].submittedAt)}</div>
                      )}
                    </div>
                  </div>
                  <Link href={`/my/submissions/new?taskId=${task.id}`}>
                    <Button size="sm">
                      {submitted ? '修改提交' : '提交文档'}
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )
        })}

        {tasks.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无待办任务
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 src/app/(member)/my/submissions/page.tsx**

```typescript
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate } from '@/lib/utils'

export default async function MySubmissionsPage() {
  const user = await currentUser()
  if (!user) return null

  const submissions = await prisma.submission.findMany({
    where: { userId: user.id },
    include: {
      task: { select: { id: true, title: true, status: true } },
      feedback: { select: { id: true, rating: true, content: true } },
    },
    orderBy: { submittedAt: 'desc' },
  })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">我的提交</h1>

      <div className="space-y-4">
        {submissions.map((sub) => (
          <Card key={sub.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="font-semibold">{sub.task.title}</span>
                  <span className="text-sm text-muted-foreground ml-2">
                    版本 {sub.version}
                  </span>
                </div>
                <Badge variant={sub.task.status === 'OPEN' ? 'success' : 'secondary'}>
                  {sub.task.status === 'OPEN' ? '进行中' : '已关闭'}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground mb-2">
                提交时间: {formatDate(sub.submittedAt)}
              </div>
              {sub.feedback && (
                <div className="bg-gray-50 p-3 rounded mt-2">
                  <div className="font-medium mb-1">
                    管理员反馈
                    {sub.feedback.rating && (
                      <span className="ml-2 text-yellow-500">
                        {'★'.repeat(sub.feedback.rating)}
                      </span>
                    )}
                  </div>
                  {sub.feedback.content && (
                    <div className="text-sm text-muted-foreground">{sub.feedback.content}</div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}

        {submissions.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无提交记录
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 创建 src/app/(member)/my/submissions/new/page.tsx**

```typescript
'use client'

import { use, useActionState } from 'react'
import { submitDocxAction, type SubmissionState } from '@/app/actions/submission'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function NewSubmissionPage({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>
}) {
  return <SubmitFormWrapper searchParams={searchParams} />
}

function SubmitFormWrapper({
  searchParams,
}: {
  searchParams: Promise<{ taskId?: string }>
}) {
  // 使用 React 19 的 use() hook 解析 Promise
  const params = use(searchParams)
  const taskId = parseInt(params.taskId || '0')

  const [state, formAction, isPending] = useActionState<SubmissionState, FormData>(
    (prevState, formData) => submitDocxAction(taskId, prevState, formData),
    {}
  )

  if (!taskId) {
    return <div className="text-center text-muted-foreground py-12">缺少任务参数</div>
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>提交文档</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          {state.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
              提交成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="file">选择文档 (.docx)</Label>
            <Input
              id="file"
              name="file"
              type="file"
              accept=".docx"
              required
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '提交中...' : '提交'}
            </Button>
            <a href="/my/tasks">
              <Button type="button" variant="outline">返回</Button>
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: add member task and submission pages"
```

---

## Chunk 5: 评价反馈与通知

### Task 5.1: 实现反馈 Server Actions

**Files:**
- Create: `src/app/actions/feedback.ts`

- [ ] **Step 1: 创建 src/app/actions/feedback.ts**

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'
import { z } from 'zod'

const createFeedbackSchema = z.object({
  content: z.string().optional(),
  rating: z.coerce.number().min(1).max(5).optional().nullable(),
})

export type FeedbackState = { error?: string; success?: boolean }

export async function createFeedbackAction(
  submissionId: number,
  _prevState: FeedbackState,
  formData: FormData
): Promise<FeedbackState> {
  await requireAdmin()

  const validated = createFeedbackSchema.safeParse({
    content: formData.get('content'),
    rating: formData.get('rating') || null,
  })

  if (!validated.success) {
    return { error: validated.error.errors[0].message }
  }

  // 检查是否已有反馈
  const existing = await prisma.feedback.findUnique({
    where: { submissionId },
  })

  if (existing) {
    await prisma.feedback.update({
      where: { submissionId },
      data: {
        content: validated.data.content || null,
        rating: validated.data.rating,
      },
    })
  } else {
    const admin = await requireAdmin()
    await prisma.feedback.create({
      data: {
        submissionId,
        adminId: admin.id,
        content: validated.data.content || null,
        rating: validated.data.rating,
      },
    })
  }

  revalidatePath('/admin/tasks')
  return { success: true }
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add feedback server actions"
```

---

### Task 5.2: 实现反馈页面

**Files:**
- Create: `src/app/(admin)/admin/submissions/[id]/feedback/page.tsx`

- [ ] **Step 1: 创建 src/app/(admin)/admin/submissions/[id]/feedback/page.tsx**

```typescript
'use client'

import { use, useActionState } from 'react'
import { createFeedbackAction, type FeedbackState } from '@/app/actions/feedback'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'

export default function FeedbackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const submissionId = parseInt(id)

  const [state, formAction, isPending] = useActionState<FeedbackState, FormData>(
    (prevState, formData) => createFeedbackAction(submissionId, prevState, formData),
    {}
  )

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>评价反馈</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          {state.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
              保存成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="rating">评分 (1-5)</Label>
            <Input
              id="rating"
              name="rating"
              type="number"
              min="1"
              max="5"
              placeholder="1-5 分，可选"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">反馈内容</Label>
            <textarea
              id="content"
              name="content"
              className="flex min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              placeholder="请输入反馈内容（可选）"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? '保存中...' : '保存反馈'}
            </Button>
            <a href="/admin/tasks">
              <Button type="button" variant="outline">返回</Button>
            </a>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: 提交**

```bash
git add -A && git commit -m "feat: add feedback page for admin"
```

---

### Task 5.3: 实现通知功能

**Files:**
- Create: `src/lib/notification.ts`
- Create: `src/app/actions/notification.ts`
- Create: `src/app/(member)/notifications/page.tsx`

- [ ] **Step 1: 创建 src/lib/notification.ts**

```typescript
import { prisma } from '@/lib/db'

export async function createNotification(params: {
  userId: number
  title: string
  content?: string
  link?: string
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      title: params.title,
      content: params.content || null,
      link: params.link || null,
    },
  })
}

export async function notifyAllMembers(params: {
  title: string
  content?: string
  link?: string
}) {
  const members = await prisma.user.findMany({
    where: { role: 'MEMBER', isActive: true },
    select: { id: true },
  })

  const notifications = members.map((m) => ({
    userId: m.id,
    title: params.title,
    content: params.content || null,
    link: params.link || null,
  }))

  return prisma.notification.createMany({ data: notifications })
}
```

- [ ] **Step 2: 创建 src/app/actions/notification.ts**

```typescript
'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'

export async function markNotificationReadAction(id: number): Promise<void> {
  const user = await requireAuth()

  await prisma.notification.updateMany({
    where: { id, userId: user.id },
    data: { isRead: true },
  })

  revalidatePath('/notifications')
}

export async function markAllReadAction(): Promise<void> {
  const user = await requireAuth()

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  })

  revalidatePath('/notifications')
}
```

- [ ] **Step 3: 创建 src/app/(member)/notifications/page.tsx**

```typescript
import Link from 'next/link'
import { prisma } from '@/lib/db'
import { currentUser } from '@/lib/auth'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { markAllReadAction } from '@/app/actions/notification'

export default async function NotificationsPage() {
  const user = await currentUser()
  if (!user) return null

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const unreadCount = notifications.filter((n) => !n.isRead).length

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          通知
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">{unreadCount}</Badge>
          )}
        </h1>
        {unreadCount > 0 && (
          <form action={markAllReadAction}>
            <Button type="submit" variant="outline" size="sm">全部标记已读</Button>
          </form>
        )}
      </div>

      <div className="space-y-4">
        {notifications.map((n) => (
          <Card key={n.id} className={n.isRead ? 'opacity-60' : ''}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium mb-1">{n.title}</div>
                  {n.content && (
                    <div className="text-sm text-muted-foreground mb-2">{n.content}</div>
                  )}
                  <div className="text-xs text-muted-foreground">
                    {formatDate(n.createdAt)}
                  </div>
                </div>
                {!n.isRead && <Badge>未读</Badge>}
              </div>
              {n.link && (
                <Link href={n.link} className="text-sm text-primary hover:underline mt-2 inline-block">
                  查看详情 →
                </Link>
              )}
            </CardContent>
          </Card>
        ))}

        {notifications.length === 0 && (
          <div className="text-center text-muted-foreground py-12">
            暂无通知
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add notification system"
```

---

### Task 5.4: 验证与构建

- [ ] **Step 1: 本地开发测试**

```bash
cd /home/z/report-hub && npm run dev
```

Expected: 服务启动成功，访问 http://localhost:3000 能看到登录页

- [ ] **Step 2: 测试登录功能**

使用种子账号测试：
- 管理员: admin / admin123
- 成员: member1 / member123

- [ ] **Step 3: 生产构建**

```bash
cd /home/z/report-hub && npm run build
```

Expected: 构建成功无错误

- [ ] **Step 4: 最终提交**

```bash
git add -A && git commit -m "chore: final build verification"
```

---

### Task 5.5: 实现用户管理功能

**Files:**
- Create: `src/app/actions/user.ts`
- Create: `src/app/(admin)/admin/users/page.tsx`

- [ ] **Step 1: 创建 src/app/actions/user.ts**

```typescript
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

export async function toggleUserActiveAction(userId: number): Promise<void> {
  await requireAdmin()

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
```

- [ ] **Step 2: 创建 src/app/(admin)/admin/users/page.tsx**

```typescript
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
```

- [ ] **Step 3: 创建 src/app/(admin)/admin/users/client.tsx**

```typescript
'use client'

import { useActionState } from 'react'
import { createUserAction, toggleUserActiveAction, type UserState } from '@/app/actions/user'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import type { UserData } from './page'

// 用户列表组件
function UserList({ users }: { users: UserData[] }) {
  return (
    <div className="space-y-2">
      {users.map((user) => (
        <div key={user.id} className="flex justify-between items-center p-4 border rounded-lg">
          <div>
            <div className="font-medium">{user.name}</div>
            <div className="text-sm text-muted-foreground">
              {user.username} · {user.role === 'ADMIN' ? '管理员' : '成员'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={user.isActive ? 'success' : 'secondary'}>
              {user.isActive ? '正常' : '已禁用'}
            </Badge>
            <form action={() => toggleUserActiveAction(user.id)}>
              <Button type="submit" variant="outline" size="sm">
                {user.isActive ? '禁用' : '启用'}
              </Button>
            </form>
          </div>
        </div>
      ))}
      {users.length === 0 && (
        <div className="text-center text-muted-foreground py-8">暂无用户</div>
      )}
    </div>
  )
}

// 创建用户表单组件
function CreateUserForm() {
  const [state, formAction, isPending] = useActionState<UserState, FormData>(
    createUserAction,
    {}
  )

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>添加用户</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          {state.error && (
            <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
              {state.error}
            </div>
          )}
          {state.success && (
            <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md">
              用户创建成功！
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="username">用户名</Label>
            <Input id="username" name="username" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">姓名</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">初始密码</Label>
            <Input id="password" name="password" type="password" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">角色</Label>
            <select
              id="role"
              name="role"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="MEMBER">成员</option>
              <option value="ADMIN">管理员</option>
            </select>
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? '创建中...' : '创建用户'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

// 客户端页面组件
export function UsersPageClient({ users }: { users: UserData[] }) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">用户管理</h1>
      <CreateUserForm />
      <Card>
        <CardHeader>
          <CardTitle>用户列表</CardTitle>
        </CardHeader>
        <CardContent>
          <UserList users={users} />
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add user management for admin"
```

---

### Task 5.6: 实现文档在线预览

**Files:**
- Create: `src/app/(admin)/admin/submissions/[id]/preview/page.tsx`
- Create: `src/app/api/uploads/[...path]/route.ts`

- [ ] **Step 1: 创建文档预览页面 src/app/(admin)/admin/submissions/[id]/preview/page.tsx**

```typescript
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import { docxToHtml } from '@/lib/docx'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import Link from 'next/link'

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const submissionId = parseInt(id)

  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      user: { select: { name: true } },
      task: { select: { title: true } },
    },
  })

  if (!submission) {
    notFound()
  }

  // 将 docx 转换为 HTML
  // 注意: mammoth 生成的 HTML 来自 docx 文件，相对安全
  // 生产环境建议添加 HTML 消毒处理 (如 DOMPurify)
  const htmlContent = await docxToHtml(submission.filePath)

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{submission.task.title}</h1>
          <div className="text-muted-foreground">
            提交人: {submission.user.name} · 版本 {submission.version}
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/api/uploads/${submission.filePath}`}>
            <Button variant="outline">下载原文件</Button>
          </Link>
          <Link href={`/admin/submissions/${submission.id}/feedback`}>
            <Button>添加反馈</Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>文档预览</CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </CardContent>
      </Card>
    </div>
  )
}
```

- [ ] **Step 2: 创建文件下载 API src/app/api/uploads/[...path]/route.ts**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import path from 'path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: pathParts } = await params
  const filename = pathParts.join('/')
  const filepath = path.join(UPLOAD_DIR, filename)

  try {
    const file = await readFile(filepath)
    return new NextResponse(file, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch {
    return new NextResponse('File not found', { status: 404 })
  }
}
```

- [ ] **Step 3: 更新任务详情页添加预览链接**

在 Task 3.3 的 `src/app/(admin)/admin/tasks/[id]/page.tsx` 中，为每个提交添加预览链接：

```typescript
// 在已提交列表项中添加
<Link
  href={`/admin/submissions/${s.id}/preview`}
  className="text-primary hover:underline text-sm mr-2"
>
  预览
</Link>
```

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "feat: add document preview for admin"
```

---

## 完成检查清单

- [ ] 项目初始化完成，依赖安装成功
- [ ] 数据库初始化，种子数据创建成功
- [ ] 登录/登出功能正常
- [ ] 管理员可创建/关闭/删除任务
- [ ] 成员可提交/修改文档
- [ ] 管理员可查看提交统计
- [ ] 管理员可添加评价反馈
- [ ] 通知功能正常
- [ ] 生产构建成功
