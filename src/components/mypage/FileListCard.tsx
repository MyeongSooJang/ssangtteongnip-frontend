import { useRef, useState } from 'react'
import { UploadCloud } from 'lucide-react'
import type { FileType, UserFile } from '@/api/types'
import { downloadFile } from '@/api/profile'
import { useDeleteFile, useUploadFile } from '@/hooks/useProfile'
import { FILE_TYPES, FILE_TYPE_LABELS, getFileErrorMessage, validateFile } from '@/lib/files'
import { formatDateTime, formatFileSize } from '@/lib/profile'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SectionCard } from '@/components/ui/section-card'
import FilePreviewDialog from './FilePreviewDialog'

export default function FileListCard({ files }: { files: UserFile[] }) {
  const upload = useUploadFile()
  const remove = useDeleteFile()
  const inputRef = useRef<HTMLInputElement>(null)
  const [type, setType] = useState<FileType | ''>('')
  const [dragging, setDragging] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [previewing, setPreviewing] = useState<UserFile | null>(null)

  const errorMessage =
    localError
    ?? (upload.error ? getFileErrorMessage(upload.error, '파일을 업로드하지 못했습니다.') : null)
    ?? (remove.error ? getFileErrorMessage(remove.error, '파일을 삭제하지 못했습니다.') : null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    upload.reset()
    remove.reset()
    if (type === '') {
      setLocalError('파일 종류를 먼저 선택해 주세요.')
      return
    }
    const invalid = validateFile(file)
    setLocalError(invalid)
    if (invalid === null) upload.mutate({ file, type })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleDownload = async (file: UserFile) => {
    setLocalError(null)
    try {
      const blob = await downloadFile(file.id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = file.fileName
      link.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      setLocalError(getFileErrorMessage(error, '파일을 내려받지 못했습니다.'))
    }
  }

  const handleDelete = (file: UserFile) => {
    if (!window.confirm(`'${file.fileName}' 파일을 삭제할까요?`)) return
    setLocalError(null)
    upload.reset()
    remove.mutate(file.id)
  }

  const busy = upload.isPending || remove.isPending

  return (
    <SectionCard title="파일" description="PDF 파일만 올릴 수 있고, 한 파일당 최대 10MB입니다. 종류를 고른 뒤 올려 주세요.">
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        aria-label="파일 선택"
        className="hidden"
        onChange={e => {
          handleFile(e.target.files?.[0])
          e.target.value = ''
        }}
      />

      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-6 text-center transition-colors',
          dragging ? 'border-brand-500 bg-brand-50' : 'border-line bg-white',
        )}
      >
        <UploadCloud size={24} className={dragging ? 'text-brand-500' : 'text-ink-400'} aria-hidden />
        <p className="text-sm text-ink-900">PDF 파일을 여기로 끌어다 놓으세요</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <select
            aria-label="파일 종류"
            value={type}
            onChange={e => setType(e.target.value as FileType | '')}
            className="h-9 rounded-md border border-line bg-white px-2 text-sm text-ink-900"
          >
            <option value="">종류 선택</option>
            {FILE_TYPES.map(value => (
              <option key={value} value={value}>{FILE_TYPE_LABELS[value]}</option>
            ))}
          </select>
          <Button type="button" variant="brand" size="sm" onClick={() => inputRef.current?.click()} disabled={busy || type === ''}>
            {upload.isPending ? '업로드 중...' : '파일 선택'}
          </Button>
        </div>
      </div>

      {errorMessage && <p role="alert" className="mt-3 text-sm text-danger">{errorMessage}</p>}

      {files.length === 0 ? (
        <p className="mt-6 text-sm text-ink-600">등록된 파일이 없습니다.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line">
          {files.map(file => (
            <li key={file.id} className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 xl:flex-row xl:items-center xl:justify-between">
              <div className="min-w-0 space-y-1">
                <p data-testid="file-name" className="break-all text-sm font-medium text-ink-900">{file.fileName}</p>
                <p className="text-xs text-ink-600">
                  <span>{FILE_TYPE_LABELS[file.type]}</span>
                  {' · '}
                  <span>{formatFileSize(file.sizeBytes)} · {formatDateTime(file.createdAt)} 업로드</span>
                </p>
              </div>
              {/* 좁은 화면에서는 버튼 글자가 파일명과 같은 선에서 시작하도록 버튼 안쪽 여백만큼 당긴다. */}
              <div className="-ml-3 flex shrink-0 xl:-mr-3 xl:ml-0">
                <Button type="button" variant="ghost" size="sm" onClick={() => setPreviewing(file)} disabled={busy} aria-label={`${file.fileName} 미리보기`}>
                  미리보기
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => handleDownload(file)} disabled={busy} aria-label={`${file.fileName} 내려받기`}>
                  내려받기
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => handleDelete(file)} disabled={busy} aria-label={`${file.fileName} 삭제`} className="text-danger hover:text-danger">
                  삭제
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {previewing && (
        <FilePreviewDialog
          open
          onOpenChange={open => { if (!open) setPreviewing(null) }}
          fileId={previewing.id}
          fileName={previewing.fileName}
        />
      )}
    </SectionCard>
  )
}
