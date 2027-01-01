import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProfile } from '@/hooks/useProfile'
import { Button } from '@/components/ui/button'
import ProfileSummaryCard from '@/components/mypage/ProfileSummaryCard'
import ProfileSection from '@/components/mypage/ProfileSection'
import NicknameSection from '@/components/mypage/NicknameSection'
import FileListCard from '@/components/mypage/FileListCard'
import { PROFILE_SECTIONS } from '@/components/mypage/sections'

const FILES_TAB = 'files'
const NICKNAME_TAB = 'nickname'
// 준비 시작일 필드가 있는 탭
const START_DATE_TAB = 'basic'

const TABS = [
  ...PROFILE_SECTIONS.map(section => ({ id: section.id as string, title: section.title })),
  { id: NICKNAME_TAB, title: '닉네임' },
  { id: FILES_TAB, title: '파일' },
]

export default function MyPage() {
  const { data: profile, isLoading, isError } = useProfile()
  const [searchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState<string>(
    TABS.some(tab => tab.id === requestedTab) ? (requestedTab as string) : TABS[0].id,
  )

  if (isLoading) return <div className="text-sm text-ink-600">불러오는 중...</div>
  if (isError || !profile) return <div className="text-sm text-danger">프로필을 불러오지 못했습니다.</div>

  const activeSection = PROFILE_SECTIONS.find(section => section.id === activeTab)

  return (
    <div className="space-y-6">
      <ProfileSummaryCard profile={profile} onGoToStartDateInput={() => setActiveTab(START_DATE_TAB)} />

      <div className="grid gap-6 lg:grid-cols-[180px_1fr]">
        <nav
          aria-label="마이페이지 메뉴"
          className="flex flex-wrap gap-1 lg:flex-col lg:self-start"
        >
          {TABS.map(({ id, title }) => (
            <Button
              key={id}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab(id)}
              aria-current={activeTab === id ? 'page' : undefined}
              className={
                activeTab === id
                  ? 'bg-brand-100 text-brand-700 hover:bg-brand-100 hover:text-brand-700 lg:justify-start'
                  : 'text-ink-600 lg:justify-start'
              }
            >
              {title}
            </Button>
          ))}
        </nav>

        <div className="min-w-0">
          {activeSection ? (
            <ProfileSection key={activeSection.id} section={activeSection} profile={profile} />
          ) : activeTab === NICKNAME_TAB ? (
            <NicknameSection />
          ) : (
            <FileListCard files={profile.files} />
          )}
        </div>
      </div>
    </div>
  )
}
