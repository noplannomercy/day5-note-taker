# Note Taker with Tags - Architecture

## System Overview

**Purpose:** Quick, frictionless note-taking with markdown support and tag-based organization

**Target Users:**
- Students taking class notes
- Professionals capturing ideas
- Developers logging bugs/features

**Key Constraints:**
- Single HTML file + modular JS (no build tools)
- LocalStorage only (5MB limit)
- Must sanitize all markdown (XSS prevention)
- Auto-save with 1s debounce

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph UI["User Interface"]
        Editor[Note Editor]
        List[Notes List]
        Search[Search Bar]
        Tags[Tag Filter]
    end

    subgraph Core["Core Components"]
        NM[Note Manager<br/>notes.js]
        MR[Markdown Renderer<br/>markdown.js]
        SE[Search Engine<br/>search.js]
        TS[Tag System<br/>notes.js]
    end

    subgraph External["External Libraries"]
        Marked[marked.js]
        DOMPurify[DOMPurify]
    end

    subgraph Storage["Storage Layer"]
        SL[Storage Manager<br/>storage.js]
        LS[(LocalStorage)]
    end

    Editor -->|content| NM
    Editor -->|markdown| MR
    List -->|select| NM
    Search -->|query| SE
    Tags -->|filter| SE

    NM -->|CRUD| SL
    SE -->|read| SL
    MR --> Marked
    Marked --> DOMPurify
    DOMPurify -->|safe HTML| UI
    SL <--> LS
```

---

## Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant E as Editor
    participant NM as Note Manager
    participant MR as Markdown Renderer
    participant SL as Storage

    Note over U,SL: Create/Edit Note Flow
    U->>E: Type content
    E->>E: Debounce (1s)
    E->>NM: saveNote(note)
    NM->>SL: persist(notes)
    SL->>SL: LocalStorage.setItem()
    NM->>MR: render(content)
    MR->>MR: marked.parse()
    MR->>MR: DOMPurify.sanitize()
    MR->>E: Safe HTML
```

```mermaid
sequenceDiagram
    participant U as User
    participant S as Search
    participant SE as Search Engine
    participant SL as Storage

    Note over U,SL: Search Flow
    U->>S: Type query
    S->>S: Debounce (300ms)
    S->>SE: search(query, tags)
    SE->>SL: loadNotes()
    SE->>SE: Filter by text + tags
    SE->>S: Matching notes
    S->>U: Display results
```

---

## Core Components

### 1. Note Manager (notes.js)
**Responsibility:** CRUD operations for notes

**Key Functions:**
- `createNote(title, content, tags)` - Create new note with UUID
- `updateNote(id, changes)` - Update existing note
- `deleteNote(id)` - Remove note with confirmation
- `getNote(id)` - Retrieve single note
- `getAllNotes()` - Get all notes sorted
- `pinNote(id)` - Toggle pin status
- `duplicateNote(id)` - Clone existing note

**Dependencies:** storage.js

### 2. Markdown Renderer (markdown.js)
**Responsibility:** Safe markdown to HTML conversion

**Key Functions:**
- `renderMarkdown(content)` - Parse and sanitize markdown
- `sanitize(html)` - XSS protection wrapper

**CRITICAL Pattern:**
```javascript
function renderMarkdown(content) {
  const html = marked.parse(content);
  return DOMPurify.sanitize(html);
}
```

**Dependencies:** marked.js, DOMPurify (CDN)

### 3. Search Engine (search.js)
**Responsibility:** Full-text search and filtering

**Key Functions:**
- `searchNotes(query, tags)` - Combined search
- `filterByTags(notes, tags)` - Tag filtering
- `highlightMatches(text, query)` - Search term highlighting
- `sortNotes(notes, sortBy)` - Sort by created/updated/title

**Performance:** < 100ms with 100 notes

**Dependencies:** storage.js

### 4. Tag System (integrated in notes.js)
**Responsibility:** Tag parsing and management

**Key Functions:**
- `parseTags(input)` - "work meeting" → ["work", "meeting"]
- `normalizeTags(tags)` - Lowercase, trim, dedupe
- `getAllTags()` - Unique tags from all notes
- `renameTag(oldName, newName)` - Bulk update
- `getTagCounts()` - Notes per tag

**Rules:**
- Max 10 tags per note
- Normalize: `tag.toLowerCase().trim()`
- No duplicates

### 5. Storage Layer (storage.js)
**Responsibility:** LocalStorage persistence

**Key Functions:**
- `saveNotes(notes)` - Persist all notes
- `loadNotes()` - Retrieve notes
- `saveSettings(settings)` - User preferences
- `loadSettings()` - Get settings
- `exportToJSON()` - Backup export
- `importFromJSON(data)` - Restore backup

**Error Handling:**
- Quota exceeded detection
- Corrupted data recovery
- Private browsing fallback

**Dependencies:** None

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Structure | HTML5 | Semantic markup |
| Styling | Tailwind CSS (CDN) | Utility-first CSS |
| Logic | Vanilla JS (ES6+) | No framework overhead |
| Markdown | marked.js (CDN) | MD → HTML parsing |
| Security | DOMPurify (CDN) | XSS sanitization |
| Storage | LocalStorage API | Client-side persistence |

---

## File Structure

```
day5-note-taker/
├── index.html          # Single HTML entry point
├── js/
│   ├── app.js          # Main controller, event handlers
│   ├── notes.js        # Note CRUD + tag system
│   ├── markdown.js     # Markdown rendering
│   ├── search.js       # Search & filter
│   └── storage.js      # LocalStorage operations
├── CLAUDE.md           # AI development guide
└── docs/
    ├── PRD.md          # Requirements
    ├── ARCHITECTURE.md # This file
    └── IMPLEMENTATION.md
```

---

## Key Design Decisions

### Why LocalStorage?
- Zero setup (no backend)
- Works offline
- Sufficient for personal notes (~5MB)
- Instant read/write

**Trade-off:** No sync across devices

### Why Markdown over Rich Text?
- Portable and future-proof
- Keyboard-friendly (no mouse)
- Easy to export
- Developers love it

### Auto-save vs Manual Save
- Reduces cognitive load
- Never lose work
- 1s debounce prevents performance issues

### Security: XSS Prevention
- Markdown can contain HTML
- User input is untrusted
- DOMPurify sanitizes ALL output

---

## Security Architecture

```mermaid
flowchart LR
    Input[User Input<br/>Markdown] --> Parse[marked.parse]
    Parse --> Dirty[Unsafe HTML<br/>may contain scripts]
    Dirty --> Sanitize[DOMPurify.sanitize]
    Sanitize --> Clean[Safe HTML<br/>scripts removed]
    Clean --> Render[innerHTML]
```

**XSS Prevention Strategy:**
1. NEVER render raw markdown directly
2. ALWAYS use: `DOMPurify.sanitize(marked.parse(content))`
3. Block: `<script>`, `onerror=`, `onclick=`, etc.

**Input Validation:**
- Tag normalization (lowercase, trim)
- Title/content length limits
- UUID generation for IDs

**Output Encoding:**
- All markdown output sanitized
- JSON export uses `JSON.stringify()`
