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
