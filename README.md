# 思想汇报收集系统

一个基于 Next.js 的文档收集与管理系统，支持任务分配、文件提交、版本管理和批量下载功能。

## 功能特性

### 用户管理
- 管理员和成员两种角色
- 用户创建、启用/禁用管理

### 任务管理
- 创建收集任务，设置截止时间
- 指定分配成员（支持多选）
- 任务状态管理（进行中/已关闭）

### 文档提交
- 成员提交 .docx 格式文档
- **支持重复提交，保留历史版本**
- 自动提取文档文本内容

### 版本历史
- 成员可查看所有提交历史
- 每个版本独立保存，可查看和下载

### 批量下载
- 管理员可打包下载所有成员的最新提交
- 支持自定义文件命名模板
- 占位符：`{name}` `{username}` `{title}` `{date}`

### 反馈系统
- 管理员对提交进行评分和评价
- 成员可查看反馈内容

## 技术栈

- **框架**: Next.js 15 (App Router)
- **数据库**: SQLite + Prisma ORM
- **UI**: Tailwind CSS + shadcn/ui
- **认证**: Cookie-based Session

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 pnpm

### 安装

```bash
# 克隆仓库
git clone https://github.com/your-username/report-hub.git
cd report-hub

# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 设置 SESSION_SECRET

# 初始化数据库
npx prisma db push

# 启动开发服务器
npm run dev
```

### 默认管理员账号

- 用户名: `admin`
- 密码: `admin123`

## 项目结构

```
src/
├── app/
│   ├── (admin)/          # 管理员页面
│   ├── (auth)/           # 认证页面
│   ├── (member)/         # 成员页面
│   ├── actions/          # Server Actions
│   └── api/              # API 路由
├── components/
│   ├── ui/               # UI 组件
│   └── download-dialog.tsx
└── lib/
    ├── auth.ts           # 认证工具
    ├── db.ts             # 数据库客户端
    ├── docx.ts           # 文档处理
    └── zip.ts            # ZIP 打包
```

## 环境变量

| 变量名 | 说明 | 示例 |
|-------|------|------|
| `DATABASE_URL` | 数据库连接 | `file:./prisma/dev.db` |
| `SESSION_SECRET` | 会话密钥 | 随机字符串 |

## 许可证

MIT
