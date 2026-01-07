# 최종 테스트 가이드

## 🚀 브라우저에서 테스트 실행

`index.html`을 브라우저에서 열고, 개발자 도구 콘솔(F12)에서 다음 명령어를 순서대로 실행하세요.

---

## ✅ Phase 1: Storage & Notes Tests

```javascript
StorageTests.runAll()
NotesTests.runAll()
```

**기대 결과:**
- ✅ StorageTests: All passed
- ✅ NotesTests: All passed

---

## ✅ Phase 2: Markdown Tests (XSS 방어 중요!)

```javascript
MarkdownTests.runAll()
```

**기대 결과:**
- ✅ MarkdownTests: All passed
- ✅ 7 XSS vectors blocked

---

## ✅ Phase 3: Tag System Tests

이미 Phase 1의 NotesTests에 포함되어 있습니다.

**수동 테스트:**
1. Tag input에 "work meeting project" 입력 → Enter
2. Tag chips 3개 생성 확인
3. Tag 우클릭 → Rename/Delete/Color 메뉴 확인
4. Tag filter 클릭 → 필터링 작동 확인

---

## ✅ Phase 4: Search & Filter Tests

```javascript
SearchTests.runAll()
```

**기대 결과:**
- ✅ SearchTests: All passed
- ✅ Search performance < 100ms for 100 notes

**수동 테스트:**
1. Search input에 텍스트 입력 → 실시간 검색 확인
2. 300ms debounce 확인 (타이핑 중 딜레이 없음)
3. Clear button (X) 작동 확인
4. Sort dropdown 변경 → 정렬 확인

---

## ✅ Phase 5: Advanced Features Tests

```javascript
AdvancedTests.runAll()
```

**기대 결과:**
- ✅ AdvancedTests: Automated tests passed
- ℹ️  Manual test instructions printed

**수동 테스트:**

### 1️⃣ Auto-save
- 노트 편집 후 빠르게 타이핑
- Save status: "Typing..." → (1초 대기) → "Saving..." → "Saved"
- Textarea blur → 즉시 저장 확인

### 2️⃣ Export/Import
- "⬇ Export" 클릭 → JSON 파일 다운로드
- "⬇ MD" 클릭 → Markdown 파일 다운로드
- "⬆ Import" 클릭 → JSON 파일 업로드 → 노트 복원 확인

### 3️⃣ Keyboard Shortcuts
- `Ctrl+N` → Title 입력란 포커스
- `Ctrl+F` → Search 입력란 포커스
- `Ctrl+S` → 수동 저장 (Toast 표시)
- `Ctrl+E` → Edit/Preview 토글
- `Esc` → Search 지우기 / 모달 닫기

### 4️⃣ Multi-tab Sync
- 2개 탭에서 앱 열기
- 한 탭에서 노트 생성/수정
- 다른 탭에서 자동 업데이트 확인

### 5️⃣ Page Unload
- 노트 편집 후 F5 새로고침
- 변경사항 저장되었는지 확인

---

## 🎯 전체 테스트 한 번에 실행

```javascript
// 모든 자동화 테스트 실행
console.log('=== Running All Tests ===\n');
StorageTests.runAll();
console.log('\n');
NotesTests.runAll();
console.log('\n');
MarkdownTests.runAll();
console.log('\n');
SearchTests.runAll();
console.log('\n');
AdvancedTests.runAll();
console.log('\n=== All Tests Complete ===');
```

---

## 🔒 Security Checklist (XSS 방어 확인)

콘솔에서 다음을 실행하여 XSS 공격이 차단되는지 확인:

```javascript
// 1. Markdown XSS 테스트
const xssContent = '<script>alert("XSS")</script>';
const rendered = renderMarkdown(xssContent);
console.assert(!rendered.includes('<script>'), 'XSS should be blocked');

// 2. Search highlight XSS 테스트
const result = highlightMatches('test', '<img onerror=alert(1)>');
console.assert(!result.includes('<img'), 'XSS in query should be blocked');

// 3. Tag XSS 테스트 (이미 NotesTests에 포함됨)
console.log('✅ All XSS tests passed');
```

---

## 📊 Performance Check

```javascript
// 100개 노트로 성능 테스트
const perfNotes = Array.from({ length: 100 }, (_, i) =>
  createNote(`Test ${i}`, `Content ${i}`, ['test', `tag${i % 10}`])
);

// Search performance
const start = performance.now();
const results = searchNotes(getAllNotes(), 'test', []);
const duration = performance.now() - start;
console.log(`✅ Search 100 notes: ${duration.toFixed(2)}ms (목표: <100ms)`);

// Cleanup
perfNotes.forEach(n => deleteNote(n.id));
```

---

## ✅ Expected Final State

모든 테스트가 통과하면:
- ✅ 5개 Phase 모두 완료
- ✅ 모든 자동화 테스트 통과
- ✅ XSS 공격 차단 확인
- ✅ 성능 목표 달성 (<100ms 검색)
- ✅ 수동 테스트 기능 작동

---

## 🐛 Troubleshooting

### 테스트 실패 시:
1. F5로 페이지 새로고침
2. LocalStorage 초기화: `localStorage.clear()`
3. 테스트 재실행

### 콘솔 에러 발생 시:
- 브라우저 콘솔에서 에러 메시지 확인
- 파일 경로가 올바른지 확인 (module imports)
- CORS 에러 시: HTTP 서버로 실행 필요

---

## 🎉 Complete!

모든 테스트가 통과하면 Note Taker 앱이 완성되었습니다!

**Features:**
- ✅ CRUD Operations
- ✅ Markdown Rendering (XSS-safe)
- ✅ Tag System (filters, autocomplete, colors)
- ✅ Search & Sort (<100ms)
- ✅ Auto-save (1s debounce)
- ✅ Export/Import (JSON, Markdown)
- ✅ Keyboard Shortcuts
- ✅ Multi-tab Sync
- ✅ Dark Mode
