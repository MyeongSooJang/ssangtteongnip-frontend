# 화면 디자인 규칙

"깔끔하다"를 **종류가 적고, 중요한 것 하나가 눈에 띈다**로 정의하고, 확인할 수 있는 규칙으로 적는다.
새 화면을 만들거나 기존 화면을 고칠 때 이 규칙을 따른다. 소개 페이지(`Intro`)의 글자 크기는 예외다.

## 적용 현황

화면 하나씩 적용한다. 적용하지 않은 화면을 다른 작업 중에 함께 고치지 않는다.

- [x] 지원 현황 (`src/pages/Applications.tsx`)
- [x] 대시보드 (`src/pages/Dashboard.tsx`)
- [x] 게시판 목록, 상세, 글쓰기 (`src/pages/Board.tsx`, `src/pages/BoardDetail.tsx`, `src/pages/BoardWrite.tsx`)
- [x] 마이페이지 (`src/pages/MyPage.tsx`)
- [x] 지원 상세 (`src/pages/ApplicationDetail.tsx`)
- [x] 일정 (`src/pages/Schedules.tsx`)
- [x] 로그인, 회원가입 (`src/pages/Login.tsx`, `src/pages/Signup.tsx`)
- [x] 회사 목록, 회사 상세 (`src/pages/Companies.tsx`, `src/pages/CompanyDetail.tsx`)
- [x] 계획 (`src/pages/Plans.tsx`)
- [x] 내 면접 기록 (`src/pages/Reviews.tsx`)
- [x] 학습 기록, 글쓰기 (`src/pages/StudyLogs.tsx`, `src/pages/StudyLogWrite.tsx`)
- [ ] 소개 페이지 (`src/pages/Intro.tsx`)

## 1. 색

| 쓰임 | 값 |
|---|---|
| 제목, 중요한 값 | `text-ink-900` |
| 설명, 부가 정보 | `text-ink-600` |
| 아이콘, placeholder | `text-ink-400` (흰 배경에서 대비가 낮아 읽어야 하는 글자에는 쓰지 않는다) |
| 주요 버튼 | `variant="brand"` |
| 선택된 필터 | `bg-brand-100 text-brand-700` |
| 오류 문구, 되돌릴 수 없는 삭제 | `danger` |
| 테두리, 구분선 | `border-line` |

- `slate-*`, `gray-*`, `red-*` 같은 Tailwind 기본색은 쓰지 않는다. 필요한 색이 없으면 `tailwind.config.js`에 토큰을 추가한다.
- 빨강은 오류와 삭제에만 쓴다. 불합격은 오류가 아니라 상태이므로 회색으로 표시한다.
- 색만으로 뜻을 전하지 않고 항상 글자를 함께 쓴다.

## 2. 글자

| 쓰임 | 값 |
|---|---|
| 페이지 제목 | `text-2xl font-bold` |
| 소제목 | `text-base font-semibold` |
| 본문, 버튼, 표 | `text-sm` (강조는 `font-medium`) |
| 배지, 보조 설명 | `text-xs` |

## 3. 간격과 모양

- 페이지 구역 사이는 `space-y-6`, 서로 관련된 요소 사이는 `gap-2` 또는 `gap-3`.
- 카드 안쪽 여백은 `p-6`, 목록 항목은 `p-4`.
- 모서리는 버튼과 입력창이 `rounded-md`, 카드가 `rounded-xl`, 배지가 `rounded-full`.
- 카드는 테두리로만 구분하고 그림자를 넣지 않는다. 그림자는 떠 있는 요소(메뉴, 대화상자)에만 쓴다.
- 표는 제목과 내용을 모두 가운데 정렬한다. 한 칸에 여러 요소가 있으면 위아래로 쌓아 가운데를 맞춘다.
- 표가 아닌 글(제목, 설명, 입력 라벨)은 왼쪽 정렬한다.

## 4. 덜어내기

- 주요 버튼(`brand`)은 화면에 하나만 둔다. 대화상자는 별도 화면으로 센다.
- 목록의 줄마다 반복되는 버튼은 배경과 테두리가 없는 `ghost`로 둔다. 반복될수록 눈에 덜 띄어야 한다.
- 관련된 정보는 한 칸에 모은다 (예: 회사명 아래에 직무).
- 좁은 화면에서는 가로 스크롤 대신 덜 중요한 열을 숨긴다. 숨긴 정보는 상세 화면에서 볼 수 있어야 한다.
- 목록이 비면 빈 표 대신 이유를 한 문장으로 알린다.

## 마치기 전 확인

1. 이 화면에서 할 일 한 가지를 3초 안에 알 수 있는가?
2. 주요 버튼이 하나뿐인가?
3. 없애도 할 일을 마칠 수 있는 글자, 테두리, 버튼이 남아 있지 않은가?
4. 모바일 폭(390px)에서 가로 스크롤 없이 핵심 정보가 보이는가?
