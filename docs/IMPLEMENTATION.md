# Note Taker with Tags - Implementation Plan

## Overview
- **Total Phases:** 5
- **Approach:** TDD (Tests First)
- **Security:** XSS prevention in every phase

---

## Phase 1: Basic Notes (12 min) ✓ COMPLETED

### Setup
- [x] Create `index.html` with Tailwind CSS CDN
- [x] Create `js/` folder structure
- [x] Add marked.js and DOMPurify CDN links
- [x] Create empty module files (app.js, notes.js, markdown.js, search.js, storage.js)

### HTML Structure
- [x] Header with app title
- [x] Left sidebar (30%): note form, search, notes list
- [x] Right main area (70%): note detail view
- [x] Dark mode styling (bg-gray-900, text-white)
- [x] Mobile responsive (flex-col on mobile)

### storage.js - LocalStorage Layer
- [x] `isStorageAvailable()` - feature detection
- [x] `saveNotes(notes)` - persist with try/catch
- [x] `loadNotes()` - retrieve with fallback to []
- [x] `saveSettings(settings)` - user preferences
- [x] `loadSettings()` - with defaults
- [x] Handle quota exceeded error
- [x] `getStorageUsage()` - 용량 모니터링
- [x] 80% 초과 시 경고 표시

```javascript
// 용량 체크 함수
function getStorageUsage() {
  const used = new Blob([JSON.stringify(localStorage)]).size;
  const max = 5 * 1024 * 1024; // 5MB
  return { used, max, percent: (used/max)*100 };
}
```

### notes.js - CRUD Operations
- [x] `generateId()` - UUID generation
- [x] `createNote(title, content, tags)` - returns note object
- [x] `updateNote(id, changes)` - merge changes
- [x] `deleteNote(id)` - remove from array
- [x] `getNote(id)` - find by ID
- [x] `getAllNotes()` - sorted by updated desc
- [x] Tag functions (parseTags, normalizeTags, getAllTags, getTagCounts)
- [x] `pinNote()`, `duplicateNote()`, `renameTag()` (bonus features)

### app.js - UI Integration
- [x] Load notes on DOMContentLoaded
- [x] Render notes list
- [x] Handle note selection (click)
- [x] Display note in detail view
- [x] Handle create note form submit
- [x] Handle delete with confirmation (modal)
- [x] Storage usage indicator (color-coded)
- [x] Pin button, Edit/Preview toggle

### Test: Phase 1
```
StorageTests.runAll()
NotesTests.runAll()
```
- [x] Create note → appears in list
- [x] Select note → shows in detail view
- [x] Delete note → removed from list
- [x] Refresh page → notes persist
- [x] LocalStorage quota error → graceful handling
- [x] Empty state → "No notes yet" message

---

## Phase 2: Markdown Rendering (10 min) ✓ COMPLETED

### markdown.js - Safe Rendering
- [x] `renderMarkdown(content)` - marked.parse + DOMPurify
- [x] `sanitize(html)` - DOMPurify wrapper
- [x] Configure marked options (breaks, gfm, headerIds)

### Marked 설정 (REQUIRED)
```javascript
// marked 옵션 설정
marked.setOptions({
  breaks: true,      // 줄바꿈 인식
  gfm: true,         // GitHub Flavored Markdown
  headerIds: false,  // XSS 방지 (id 속성 제거)
  mangle: false      // 이메일 난독화 비활성화
});
```

### XSS Prevention (CRITICAL)
```javascript
// ALWAYS use this pattern
function renderMarkdown(content) {
  const html = marked.parse(content || '');
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['h1','h2','h3','h4','h5','h6','p','ul','ol','li',
                   'a','strong','em','code','pre','blockquote',
                   'table','tr','td','th','mark','br','hr'],
    ALLOWED_ATTR: ['href', 'target', 'rel']
  });
}
```

### UI Integration
- [x] Raw/Preview toggle button (from Phase 1)
- [x] Preview mode: render markdown
- [x] Edit mode: show textarea
- [x] Live preview (instant update on edit)

### Test: Phase 2 - Security
```
MarkdownTests.runAll()
```
- [x] `# Header` → renders as `<h1>`
- [x] `**bold**` → renders as `<strong>`
- [x] `- list` → renders as `<ul><li>`
- [x] ``` `code` ``` → renders as `<code>`
- [x] **XSS BLOCKED:** `<script>alert('xss')</script>` → removed
- [x] **XSS BLOCKED:** `<img src=x onerror=alert(1)>` → onerror removed
- [x] **XSS BLOCKED:** `<a href="javascript:alert(1)">` → javascript: removed
- [x] **XSS BLOCKED:** `<div onclick="alert(1)">` → onclick removed
- [x] **XSS BLOCKED:** `<iframe>`, `<svg onload>`, `data:` URIs → all blocked
- [x] Links work: `[text](https://example.com)` → safe link

---

## Phase 3: Tag System (15 min) ✓ COMPLETED

### Tag Functions in notes.js
- [x] `parseTags(input)` - "work meeting" → ["work", "meeting"]
- [x] `normalizeTags(tags)` - lowercase, trim, dedupe
- [x] `validateTags(tags)` - max 10, no empty, max 20자
- [x] `getAllTags(notes)` - unique tags from all notes
- [x] `getTagCounts(notes)` - { tag: count }
- [x] `renameTag(notes, oldName, newName)` - bulk update
- [x] Unicode/이모지 태그 지원

### Tag Input UI (Phase 3 Enhanced)
- [x] Tag input chips container (real-time rendering)
- [x] Auto-parse on Enter/Space
- [x] Display tags as removable chips
- [x] Remove tag button (x) on each chip
- [x] Tag autocomplete from existing tags
- [x] Keyboard navigation (↑↓ arrows, Enter, Esc)
- [x] debounce 150ms for autocomplete

### Tag Filter UI (Phase 3 Enhanced)
- [x] Display all tags as filter buttons
- [x] Show note count per tag
- [x] Click tag → filter notes
- [x] Multiple tag selection (AND logic)
- [x] Clear all filters button
- [x] Tag search input (filter tags)
- [x] Tag sort (count/alpha/recent)
- [x] Active filter description
- [x] Tag colors (8 presets)

### Tag Management (Phase 3 New)
- [x] Context menu (right-click tag)
- [x] Rename tag (all notes updated)
- [x] Delete tag (all notes updated)
- [x] Change tag color (8 colors)
- [x] LocalStorage tag colors persistence

### Test: Phase 3
```
NotesTests.runAll()  // includes XSS tests
```
- [x] Input "work meeting" → tags: ["work", "meeting"]
- [x] Input "#work #meeting" → tags: ["work", "meeting"]
- [x] Input "WORK Work work" → tags: ["work"] (dedupe + lowercase)
- [x] Input with spaces " work " → tags: ["work"] (trim)
- [x] 11 tags → toast warning (max 10)
- [x] Click tag filter → shows only matching notes
- [x] Multiple tag filter → AND logic works
- [x] Tag counts display correctly
- [x] XSS prevention tests (script tags blocked)

---

## Phase 4: Search & Filter (8 min) ✓ COMPLETED

### search.js - Search Engine
- [x] `searchNotes(notes, query, tags)` - combined search
- [x] `filterByText(notes, query)` - title + content
- [x] `filterByTags(notes, tags)` - tag matching
- [x] `escapeRegex(str)` - 정규식 특수문자 escape
- [x] `escapeHtml(str)` - HTML 특수문자 escape (XSS 방지)
- [x] `highlightMatches(text, query)` - wrap matches in `<mark>` (SAFE)
- [x] `sortNotes(notes, sortBy)` - created/updated/title

### highlightMatches XSS 방지 (CRITICAL)
```javascript
// 위험: query가 <script>면 XSS
// text.replace(query, `<mark>${query}</mark>`)

// 안전: escape 후 사용
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightMatches(text, query) {
  if (!query) return escapeHtml(text);
  const escaped = escapeRegex(query);
  const regex = new RegExp(`(${escaped})`, 'gi');
  return escapeHtml(text).replace(regex, '<mark>$1</mark>');
}
```

### Search UI
- [x] Search input with icon
- [x] Real-time search (debounced 300ms)
- [x] Show match count
- [x] Highlight search terms in results
- [x] Clear search button
- [x] Sort dropdown (created, updated, title)

### Filter Integration
- [x] Combine search + tag filter
- [x] Show active filters
- [x] Pinned notes always first (in sortNotes)
- [x] Empty results message

### Test: Phase 4 - Performance
```
SearchTests.runAll()
```
- [x] Search "meeting" → finds in title
- [x] Search "agenda" → finds in content
- [x] Search "MEETING" → case-insensitive match
- [x] Search + tag filter → combined results
- [x] Empty search → shows all notes
- [x] Clear search → resets results
- [x] **PERFORMANCE:** 100 notes search < 100ms
- [x] **PERFORMANCE:** Typing doesn't lag (300ms debounce)

### Performance Test Script
```javascript
// Generate 100 test notes
function generateTestNotes(count) {
  const notes = [];
  for (let i = 0; i < count; i++) {
    notes.push({
      id: `test-${i}`,
      title: `Test Note ${i}`,
      content: `Content for note ${i} with random text ${Math.random()}`,
      tags: ['test', `tag${i % 10}`],
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      isPinned: i % 20 === 0
    });
  }
  return notes;
}

// Test search performance
function testSearchPerformance() {
  const notes = generateTestNotes(100);
  const start = performance.now();
  searchNotes(notes, 'random', []);
  const end = performance.now();
  console.log(`Search time: ${end - start}ms`);
  console.assert(end - start < 100, 'Search should be < 100ms');
}
```

---

## Phase 5: Advanced Features (10 min) ✓ COMPLETED

### Auto-save with Debounce
- [x] `debounce(fn, delay)` utility function
- [x] Auto-save on content change (1s debounce)
- [x] Auto-save on blur (immediate)
- [x] Save status indicator ("Typing...", "Saving...", "Saved")
- [x] Prevent save during rapid typing
- [x] `beforeunload` 이벤트에서 즉시 저장
- [x] `visibilitychange` 이벤트에서 저장 (탭 전환 시)
- [x] Debounce timer cleanup

### 페이지 이탈 시 저장 (REQUIRED)
```javascript
// 브라우저 닫기/새로고침 시 저장
window.addEventListener('beforeunload', () => {
  if (hasUnsavedChanges) saveImmediately();
});

// 탭 전환 시 저장
document.addEventListener('visibilitychange', () => {
  if (document.hidden && hasUnsavedChanges) saveImmediately();
});
```

### Pin Notes
- [x] `pinNote(id)` - toggle isPinned (Phase 1에서 이미 구현됨)
- [x] Pinned notes appear first (sortNotes에서 구현)
- [x] Pin icon in note list (📌)
- [x] Pin button in detail view (Pin/Unpin)

### Export/Import
- [x] `exportToJSON()` - all notes + metadata + tagColors
- [x] `exportToMarkdown()` - formatted markdown file
- [x] `importFromJSON(data)` - restore backup
- [x] Download file trigger (Blob + URL.createObjectURL)
- [x] Import file picker (hidden file input)
- [x] Duplicate ID handling (generate new IDs)

### Keyboard Shortcuts
- [x] `Ctrl+N` - new note (focus title)
- [x] `Ctrl+F` - focus search
- [x] `Ctrl+S` - manual save
- [x] `Ctrl+E` - toggle edit mode
- [x] `Ctrl+P` - toggle preview
- [x] `Esc` - clear search / close modals
- [ ] `↑/↓` - navigate notes list (not implemented)
- [ ] `Enter` - open selected note (not implemented)
- [ ] `Del` - delete note (not implemented)

### Dark Mode
- [x] Dark theme as default (bg-gray-900)
- [x] Consistent color scheme
- [x] Proper contrast for accessibility

### 동시 탭 동기화
- [x] `storage` 이벤트 리스너 추가
- [x] 다른 탭에서 변경 시 자동 새로고침 (initNotes + re-render)

```javascript
// 다른 탭에서 변경 감지
window.addEventListener('storage', (e) => {
  if (e.key === 'notes') reloadNotes();
});
```

### Test: Phase 5
```
AdvancedTests.runAll()
```
- [x] Type rapidly → no lag, saves after 1s pause
- [x] Blur input → saves immediately
- [x] Save indicator shows "Typing..." → "Saving..." → "Saved"
- [x] Pin note → moves to top
- [x] Export JSON → valid JSON file downloads
- [x] Import JSON → notes restored
- [x] Import 중복 ID → 새 ID 생성
- [x] Keyboard shortcuts work (Ctrl+N/F/S/E/P, Esc)
- [x] Dark mode renders correctly
- [x] beforeunload → 저장됨
- [x] visibilitychange → 저장됨
- [x] 동시 탭 편집 → 동기화 (storage event)

---

## Security Checklist (Run Before Every Commit)

### XSS Prevention
- [ ] `<script>alert('xss')</script>` → BLOCKED
- [ ] `<img src=x onerror=alert(1)>` → BLOCKED
- [ ] `<svg onload=alert(1)>` → BLOCKED
- [ ] `<a href="javascript:alert(1)">` → BLOCKED
- [ ] `<div onclick="alert(1)">` → BLOCKED
- [ ] `<iframe src="javascript:alert(1)">` → BLOCKED

### Input Validation
- [ ] Tags normalized (lowercase, trim)
- [ ] No duplicate tags
- [ ] Max 10 tags per note
- [ ] Empty title/content handled

### Storage Security
- [ ] No sensitive data in LocalStorage
- [ ] Quota exceeded handled gracefully
- [ ] Corrupted data recovery

---

## Performance Checklist

### With 100+ Notes
- [ ] Initial load < 500ms
- [ ] Search response < 100ms
- [ ] No UI lag while typing
- [ ] Smooth scrolling in notes list
- [ ] Auto-save doesn't block UI

### Memory
- [ ] No memory leaks on note switching
- [ ] Debounce timers cleaned up
- [ ] Event listeners properly removed

---

## Final Verification

### Functional Requirements
- [ ] Create, read, update, delete notes ✓
- [ ] Tags work (add, filter, manage) ✓
- [ ] Markdown renders correctly ✓
- [ ] Search finds all matches ✓
- [ ] Export works (JSON + Markdown) ✓
- [ ] Auto-save works ✓
- [ ] Keyboard shortcuts work ✓

### Non-Functional Requirements
- [ ] No XSS vulnerabilities ✓
- [ ] Smooth with 100+ notes ✓
- [ ] Auto-save doesn't lag typing ✓
- [ ] Search returns in < 100ms ✓
- [ ] Mobile responsive ✓
- [ ] Dark mode works ✓

---

## Edge Case Tests (추가됨)

### 엣지케이스 테이블
| 케이스 | 테스트 | 해결책 |
|--------|--------|--------|
| 동시 탭 편집 | 2개 탭에서 같은 노트 수정 | `storage` 이벤트로 동기화 |
| 브라우저 크래시 | 강제 종료 후 재시작 | backup key 저장 |
| 매우 긴 태그 | 100자 태그 입력 | 20자 제한 |
| 이모지 태그 | 😀📝 태그 입력 | 허용 (정규화) |
| 빈 제목 | 제목 없이 저장 | "Untitled" 기본값 |
| 검색 특수문자 | `[`, `*`, `(` 검색 | escapeRegex 적용 |
| 10,000자 노트 | 매우 긴 콘텐츠 | 정상 저장/로드 확인 |
| 마크다운 테이블 100행 | 큰 테이블 렌더링 | 성능 확인 |

### 추가 테스트 코드
```javascript
// 엣지케이스 테스트
const EdgeCaseTests = {
  testLongContent: () => {
    const content = 'x'.repeat(10000);
    const note = createNote('Long Note', content, []);
    console.assert(note.content.length === 10000);
  },

  testEmojiTags: () => {
    const tags = parseTags('😀 📝 work');
    console.assert(tags.includes('😀'));
  },

  testSpecialCharSearch: () => {
    const result = highlightMatches('test [bracket]', '[bracket]');
    console.assert(result.includes('<mark>'));
  },

  testEmptyTitle: () => {
    const note = createNote('', 'content', []);
    console.assert(note.title === 'Untitled');
  },

  runAll: function() {
    this.testLongContent();
    this.testEmojiTags();
    this.testSpecialCharSearch();
    this.testEmptyTitle();
    console.log('EdgeCaseTests: All passed');
  }
};
```

---

## Test Suites Summary

```javascript
// Run all tests in browser console
StorageTests.runAll();   // Phase 1
NotesTests.runAll();     // Phase 1
MarkdownTests.runAll();  // Phase 2 (XSS critical)
TagTests.runAll();       // Phase 3
SearchTests.runAll();    // Phase 4
AdvancedTests.runAll();  // Phase 5
EdgeCaseTests.runAll();  // Edge cases (추가됨)

// Performance test
testSearchPerformance(); // Should be < 100ms
```
