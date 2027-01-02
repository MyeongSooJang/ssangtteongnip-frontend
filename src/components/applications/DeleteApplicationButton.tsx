import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDeleteApplication } from '@/hooks/useApplications'
import { getErrorMessage } from '@/lib/errors'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface Props {
  applicationId: number
  companyName: string
}

export default function DeleteApplicationButton({ applicationId, companyName }: Props) {
  const navigate = useNavigate()
  const { mutate: remove, isPending: deleting, error, reset } = useDeleteApplication()
  const [confirming, setConfirming] = useState(false)

  const closeConfirm = () => {
    reset()
    setConfirming(false)
  }

  return (
    <>
      <Button type="button" variant="ghost" size="sm" className="text-danger hover:text-danger" onClick={() => setConfirming(true)}>
        삭제
      </Button>

      <Dialog open={confirming} onOpenChange={open => !open && !deleting && closeConfirm()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{companyName} 지원 기록을 삭제할까요?</DialogTitle>
            <DialogDescription className="break-keep">
              이 지원의 일정과 면접 메모도 함께 삭제되고 되돌릴 수 없습니다. 회사 면접 후기에 익명으로 공개된 내용도 사라집니다.
            </DialogDescription>
          </DialogHeader>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {getErrorMessage(error, '지원 기록을 삭제하지 못했습니다. 잠시 후 다시 시도해주세요.')}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={closeConfirm} disabled={deleting}>취소</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={() => remove(applicationId, { onSuccess: () => navigate('/applications', { replace: true }) })}
            >
              {deleting ? '삭제 중...' : '삭제하기'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
