# Note Taker with Tags

## Tech Stack
- HTML5, Tailwind CSS (CDN), Vanilla JS (ES6+)
- marked.js (Markdown parser), DOMPurify (XSS protection)
- LocalStorage API
- Modules: app.js, notes.js, markdown.js, search.js, storage.js

## Commands
- Open: `start index.html`
- Test: Browser console + manual testing

## Development Workflow
CRITICAL: Phase-based workflow:
1. Complete each phase fully
2. Test in browser
3. Commit if tests pass
4. Update IMPLEMENTATION.md
5. Continue to next phase

DO NOT skip testing. DO NOT commit failing code.

## Git Workflow
Branches: `feature/[name]`, `fix/[name]`
Commits: `feat:`, `fix:`, `test:`, `docs:`

Before ANY commit YOU MUST:
- Test XSS prevention (DOMPurify)
- Test auto-save debounce (1 second)
- Test tag normalization (lowercase, trim)
- Test with 100+ notes (performance)
- No console errors

## Testing Requirements
IMPORTANT: Tests FIRST approach

Test coverage:
- markdown.js: XSS prevention with DOMPurify (CRITICAL)
- notes.js: CRUD operations, validation
- search.js: Full-text + tag filtering (< 100ms)
- storage.js: LocalStorage quota handling

XSS test cases:
- `<script>alert('xss')</script>` MUST be blocked
- `<img src=x onerror=alert(1)>` MUST be blocked

NEVER render markdown without `DOMPurify.sanitize()`.

## Code Conventions
- ALWAYS sanitize: `DOMPurify.sanitize(marked.parse(content))`
- ALWAYS normalize tags: `tag.toLowerCase().trim()`
- Debounce auto-save: 1 second after typing stops
- Case-insensitive search
- Dark mode default

## Critical Rules
ALWAYS:
- Use `DOMPurify.sanitize(marked.parse(content))` before innerHTML
- Debounce auto-save (1 second)
- Normalize tags (lowercase, trim, no duplicates)
- Handle LocalStorage quota exceeded
- Show save status indicator

NEVER:
- Render user markdown without sanitization
- Use innerHTML without DOMPurify
- Allow duplicate tags
- Block UI during save
- Skip XSS testing

## 키 기능 (Key Patterns from Phase 1)

### LocalStorage 관리
- **Constants pattern**: `STORAGE_KEYS` 객체로 key 관리
- **Feature detection**: `isStorageAvailable()` 먼저 체크
- **Quota handling**: `QuotaExceededError` 감지 및 사용자 알림
- **Backup strategy**: 저장 시 backup key에도 저장 (데이터 손실 방지)
- **Usage monitoring**: 80% 초과 시 경고, color-coded 인디케이터

### Note ID 생성
- **Pattern**: `note_${timestamp}_${random}` (UUID 대체)
- **Collision-free**: `Date.now()` + `Math.random()` 조합
- **Sortable**: timestamp 기반이라 자연스럽게 정렬 가능

### Tag 정규화 (Normalization)
- **항상 적용**: `toLowerCase()` + `trim()` + `slice(0, 20)`
- **중복 제거**: `Set`으로 dedupe
- **Limits**: Max 10 tags, max 20 chars per tag
- **이모지 지원**: Unicode 정규화 없이 그대로 허용

### ISO Timestamp
- **Format**: `new Date().toISOString()` (ISO 8601)
- **Created/Updated**: 생성 시 동일, 수정 시 updated만 변경
- **Relative time**: "just now", "2m ago", "1h ago", "3d ago"

### XSS 방지 (Phase 1 기본)
- **escapeHtml()**: `&<>"'` 특수문자 escape
- **innerHTML 전**: 항상 escape 먼저 (DOMPurify는 Phase 2)
- **User input**: title, content, tags 모두 escape 필요

## Phase 2 패턴 (Markdown + XSS)

### DOMPurify 설정
- **ALLOWED_TAGS**: Whitelist 방식 (명시적으로 허용된 태그만)
- **ALLOWED_ATTR**: `href`, `target`, `rel`만 허용
- **ALLOW_DATA_ATTR: false**: data-* 속성 차단
- **ALLOW_UNKNOWN_PROTOCOLS: false**: javascript:, data: 차단

### marked.js 설정
- **breaks: true**: 줄바꿈을 `<br>`로 변환
- **gfm: true**: GitHub Flavored Markdown
- **headerIds: false**: ID 속성 생성 안 함 (XSS 방지)
- **mangle: false**: 이메일 난독화 비활성화

### XSS 방어 전략
- **2단계 방어**: marked.parse() → DOMPurify.sanitize()
- **Try-catch**: 파싱 실패 시 escapeHtml로 폴백
- **Test-driven**: 7가지 XSS 벡터 자동 테스트
  - `<script>`, `onerror`, `onclick`, `javascript:`, `data:`, `<iframe>`, `<svg onload>`

## Phase 3 패턴 (Tag System 풀패키지)

### Tag Input Chips
- **실시간 렌더링**: 입력 즉시 chip 표시 (Enter/Space로 추가)
- **키보드 단축키**:
  - Enter/Space → 태그 추가
  - Backspace (빈 입력) → 마지막 chip 제거
  - x 버튼 → 개별 chip 제거
- **최대 10개 제한**: Toast 경고 + 추가 차단
- **HTML 구조**: `<div id="tag-chips-container">` + `<input id="tag-input-field">`
- **State 관리**: `let tagInputChips = []` 배열로 관리

### Autocomplete Pattern
- **Debounce**: 150ms로 성능 최적화 (과도한 렌더링 방지)
- **기존 태그 활용**: `getAllTags()` + `getTagCounts()` 기반 제안
- **키보드 내비게이션**:
  - ↑↓ 화살표 → 항목 선택 (wrap around)
  - Enter → 선택한 태그 추가
  - Esc → 드롭다운 닫기
- **Click outside**: 드롭다운 자동 닫기
- **성능**: max-h-48 overflow-y-auto (긴 리스트 대응)

### Tag Filter UI 개선
- **3가지 정렬**:
  - `count` (사용 횟수 기준, 기본값)
  - `alpha` (알파벳 순)
  - `recent` (최근 사용한 노트 기준)
- **Tag 검색**: 실시간 필터링 (debounce 200ms)
- **Active filter 표시**: 선택된 태그 목록 + "Clear all" 버튼
- **AND logic**: 여러 태그 선택 시 모두 포함된 노트만 표시

### Tag Management (Context Menu)
- **우클릭 메뉴**: 3가지 액션 (Rename/Delete/Color)
- **Rename 로직**:
  1. `renameTag(oldName, newName)` 호출 (모든 노트 일괄 수정)
  2. `tagColors` 매핑 업데이트
  3. `currentTagFilters` 업데이트
  4. LocalStorage 저장
  5. 모든 UI 재렌더링
- **Delete 로직**:
  1. 모든 노트 순회하여 태그 제거
  2. `tagColors`에서 제거
  3. `currentTagFilters`에서 제거
  4. LocalStorage 저장
- **일괄 업데이트**: Context menu의 모든 작업은 전체 노트에 반영

### Tag Colors + LocalStorage
- **8가지 프리셋**: gray, blue, green, yellow, red, purple, pink, orange
- **영구 저장**: `STORAGE_KEYS.TAG_COLORS` (별도 키 사용)
- **Fallback**: `tagColors[tag] || 'bg-gray-700'` (기본값 항상 제공)
- **적용 위치**:
  - Tag input chips
  - Tag filter buttons
  - Note list tags
  - Note detail tags
- **성능**: O(1) 색상 매핑 (객체 lookup)
- **에러 처리**: try-catch + console.error + 빈 객체 반환

### Toast Notification System
- **4가지 타입**: success, error, warning, info
- **자동 제거**: 3초 후 자동 제거 (setTimeout)
- **수동 닫기**: x 버튼으로 즉시 제거
- **위치**: fixed bottom-4 right-4 (우하단)
- **사용 예**:
  - `showToast('Renamed #work → #project', 'success')`
  - `showToast('Tag already exists', 'error')`
  - `showToast('Maximum 10 tags allowed', 'warning')`
- **XSS 방지**: 메시지에도 `escapeHtml()` 적용

### Performance 최적화
- **debounce 적용**:
  - Autocomplete: 150ms (빠른 타이핑 대응)
  - Filter search: 200ms (검색 쿼리)
- **최적화된 렌더링**:
  - 색상 매핑 O(1) (객체 사용)
  - Tag filter 정렬은 필요 시에만
- **Context menu binding**: 렌더링 시마다 재바인딩 (동적 생성 요소 대응)

### XSS Prevention (Tag 특화)
- **Tag input**: `parseTags()` + `normalizeTags()` 2단계 처리
- **렌더링**: 모든 tag 출력에 `escapeHtml()` 적용
- **테스트 케이스**:
  - `<script>alert("xss")</script>` → script 태그 제거
  - `<img onerror=alert(1)>` → event handler 제거
  - 50자 + `<script>` → 20자 truncate로 태그 무력화
- **CRITICAL**: `#${escapeHtml(tag)}` 패턴 엄격 준수