---
name: ui-preview
description: Use when a UI change is finished and needs to be shown or verified ("화면 보여줘", "화면 확인", "스크린샷 찍어줘", "PR에 스크린샷 첨부"), or when opening a PR that changes a screen. Covers 가짜 데이터(mock-preview)로 백엔드 없이 화면을 띄우는 절차와 스크린샷 캡처·첨부 절차.
---

# 화면 확인과 스크린샷 (ui-preview)

UI를 바꾸는 작업이 끝났을 때, 그리고 화면이 바뀌는 PR을 만들 때 쓴다. `mock-preview.*`는 임시 파일이라 커밋하지 않는다(훅이 막는다).

## 작업이 끝나면 가짜 데이터로 화면을 띄워 보여준다

백엔드가 꺼져 있어도 변경한 화면을 사용자가 직접 볼 수 있어야 한다. UI를 바꾸는 작업이 끝나면 아래 순서로 보여주고, 어떤 동작을 눌러 확인하면 되는지 함께 알려준다.

1. 개발 서버를 켠다 (`npm run dev -- --host 127.0.0.1`). 이미 켜져 있으면 재사용한다.
2. 프로젝트 루트에 `mock-preview.html`과 `src/mock-preview.tsx`를 임시로 만든다.
   - `mock-preview.html`에는 `index.html`의 글꼴(Pretendard) `<link>`를 그대로 넣는다. 빠뜨리면 시스템 기본 글꼴로 보여 실제 화면과 달라진다.
   - `apiClient.defaults.adapter`를 바꿔 API 응답을 메모리의 가짜 데이터로 대신한다.
   - `localStorage`에 `sub`가 들어 있는 가짜 토큰(`ssangtteongnip.accessToken`)을 넣어 로그인된 상태로 만든다.
   - 실제 `App`을 `MemoryRouter`(시작 경로는 확인할 화면)로 렌더링한다. 컴포넌트를 따로 떼어 그리지 않아야 실제 연결 로직까지 확인된다.
   - 가짜 데이터는 확인할 동작이 드러나도록 충분히 만든다 (예: 날짜별 여러 글, 쉬는 날 포함).
3. 브라우저로 `http://127.0.0.1:5173/mock-preview.html`을 연다.
4. 사용자가 확인을 마치면 두 임시 파일을 지운다. PR과 커밋에 포함하지 않는다.
5. 임시 파일을 만들었다면 PR을 머지하기 전에 반드시 삭제하고 개발 서버도 종료한다. `git status`로 `mock-preview.*`가 남아 있지 않은지 확인한 뒤에만 머지한다.

화면을 직접 확인하지 못했다면 확인한 것처럼 말하지 않고, 파일이 로드되는 것만 확인했다고 밝힌다.

## 화면이 바뀌는 PR에는 스크린샷을 첨부한다

화면을 바꾸거나 기능을 추가한 PR은 위의 가짜 데이터 화면을 실제 브라우저로 캡처해 PR 본문에 붙인다. 리뷰어가 코드를 읽기 전에 무엇이 바뀌었는지 볼 수 있어야 하고, 작성자도 캡처하면서 화면을 직접 확인하게 된다. 로직만 바뀌고 화면이 같은 PR은 생략한다.

### 캡처 방법

1. 위 "가짜 데이터로 화면을 띄워 보여준다" 순서대로 개발 서버와 `mock-preview.*`를 준비한다.
2. 브라우저 제어 도구(Chrome 확장 등)가 연결돼 있으면 그것을 쓴다. 없으면 **임시 폴더(스크래치패드)에 `playwright-core`를 설치**하고, 이미 설치된 Windows Edge를 `executablePath`로 지정해 headless로 실행한다. 프로젝트의 `package.json`에는 추가하지 않고, 브라우저도 새로 내려받지 않는다.
   - Edge 경로: `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe` (없으면 `C:/Program Files/Google/Chrome/Application/chrome.exe`)
   - `chromium.launch({ executablePath, headless: true })`, 페이지는 `http://127.0.0.1:5173/mock-preview.html`
3. 캡처 값
   - `viewport`는 1100×1000 이상으로 한다. 낮으면 위로 열리는 메뉴가 잘려 보인다.
   - `deviceScaleFactor`는 1.5, 한 장은 100KB 안팎이 되게 한다.
   - 한 장에 동작 하나가 드러나게 2~4장을 찍는다 (예: 메뉴가 열린 모습, 적용된 결과). 가짜 데이터만 보이게 하고 실제 사용자 데이터는 찍지 않는다.
4. 캡처한 이미지는 **Read로 직접 열어 눈으로 확인**한다. 의도한 동작이 보이지 않으면 PR에 붙이지 말고 원인을 찾는다.

### 저장과 첨부

- 이미지는 `docs/screenshots/<기능-이름>/NN-설명.png`에 두고 별도 커밋으로 남긴다. `mock-preview.*`는 커밋하지 않는다.
- PR 본문에 `## 화면` 섹션을 만들고 표와 `<img src="…" width="420">`로 넣는다. `gh`로는 이미지를 본문에 직접 올릴 수 없으므로 저장소의 파일을 링크한다.
- 링크는 브랜치 이름이 아니라 **커밋 SHA**로 고정한다. 브랜치가 지워져도 깨지지 않는다.
  `https://raw.githubusercontent.com/<소유자>/<저장소>/<커밋 SHA>/docs/screenshots/<기능-이름>/<파일>` (`gh repo view --json nameWithOwner`로 이름 확인)
- 본문을 셸이나 스크립트 문자열로 만들 때 백틱, `|`, `$`가 빠지거나 깨지는 경우가 있으므로, 올린 뒤 `gh pr view <번호> --json body -q .body`로 표와 링크가 그대로인지 확인한다.

### 정직하게 적는다

- 캡처로 확인한 범위만 "확인했다"고 쓰고, 찍지 못한 동작(예: 백엔드 연동, 삭제 버튼)은 PR 본문의 "알아둘 점"에 확인하지 못했다고 적는다.
- 캡처하다 발견한 이번 변경과 무관한 문제(잘림 등)는 고치지 말고 PR 본문에 적는다.
- 끝나면 `mock-preview.*`를 지우고 개발 서버를 종료한 뒤 `git status`로 남은 임시 파일이 없는지 확인한다.
