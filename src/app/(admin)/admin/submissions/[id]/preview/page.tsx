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

  if (isNaN(submissionId)) {
    notFound()
  }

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
