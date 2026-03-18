'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface DownloadDialogProps {
  taskId: number
  taskTitle: string
  memberNames: string[]
  disabled?: boolean
}

export function DownloadDialog({
  taskId,
  taskTitle,
  memberNames,
  disabled,
}: DownloadDialogProps) {
  const [template, setTemplate] = useState('{name}_{title}.docx')
  const [loading, setLoading] = useState(false)
  const [preview, setPreview] = useState<string[]>([])

  const updatePreview = (newTemplate: string) => {
    const previews = memberNames.slice(0, 3).map((name) =>
      newTemplate
        .replace('{name}', name)
        .replace('{username}', 'username')
        .replace('{title}', taskTitle)
        .replace('{date}', '20260318')
    )
    setPreview(previews)
  }

  const handleTemplateChange = (value: string) => {
    setTemplate(value)
    updatePreview(value)
  }

  const handleDownload = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/tasks/${taskId}/download`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nameTemplate: template }),
      })

      if (!response.ok) {
        const data = await response.json()
        alert(data.error || '下载失败')
        return
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = response.headers
        .get('Content-Disposition')
        ?.split('filename=')[1]
        ?.replace(/"/g, '') || `${taskTitle}_提交汇总.zip`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      a.remove()
    } catch (error) {
      console.error('下载失败:', error)
      alert('下载失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button disabled={disabled} onClick={() => updatePreview(template)}>
          批量下载
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>批量下载提交文件</DialogTitle>
          <DialogDescription>
            自定义文件命名格式，下载所有成员的最新提交。
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="template">命名模板</Label>
            <Input
              id="template"
              value={template}
              onChange={(e) => handleTemplateChange(e.target.value)}
              placeholder="{name}_{title}.docx"
            />
            <div className="text-xs text-muted-foreground space-y-1">
              <p>可用占位符：</p>
              <ul className="list-disc list-inside pl-2">
                <li>
                  <code>{'{name}'}</code> - 成员姓名
                </li>
                <li>
                  <code>{'{username}'}</code> - 用户名
                </li>
                <li>
                  <code>{'{title}'}</code> - 任务标题
                </li>
                <li>
                  <code>{'{date}'}</code> - 提交日期
                </li>
              </ul>
            </div>
          </div>

          {preview.length > 0 && (
            <div className="space-y-2">
              <Label>预览效果</Label>
              <div className="bg-muted p-3 rounded text-sm space-y-1">
                {preview.map((p, i) => (
                  <div key={i} className="font-mono text-xs">
                    {p}
                  </div>
                ))}
                {memberNames.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    ... 等 {memberNames.length} 个文件
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setTemplate('{name}_{title}.docx')}>
            重置
          </Button>
          <Button onClick={handleDownload} disabled={loading}>
            {loading ? '下载中...' : '确认下载'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
