# Note Taker with Tags - Product Requirements Document

## Project Overview

**Name:** Quick Note Taker with Tags  
**Type:** Single Page Application  
**Target:** Students, professionals, quick thinkers  
**Timeline:** Day 5 (50-60 minutes)

---

## WHAT (Tech Stack)

**Frontend:**
- HTML5
- Tailwind CSS (via CDN)
- Vanilla JavaScript (ES6+)

**Libraries:**
- Markdown parser (marked.js via CDN)
- DOMPurify (XSS protection via CDN)

**Storage:**
- LocalStorage API

**Structure:**
- Single HTML file
- Modular JS (app.js, notes.js, markdown.js, storage.js, search.js)
- No build tools

---

## WHY (Purpose & Goals)

**Primary Goal:**  
Quick, frictionless note-taking with powerful organization

**Target Users:**
- Students taking class notes
- Professionals capturing ideas
- Developers logging bugs/features
- Anyone needing quick thought capture

**Key Differentiators:**
- Instant capture (no login, no friction)
- Tag-based organization
- Markdown support
- Search and filter
- Export capability

---

## HOW (Features & Requirements)

### 1. Core Note Management

**Note Structure:**
```javascript
note = {
  id: "uuid",
  title: "Note title",
  content: "Note content in markdown",
  tags: ["work", "urgent", "project-x"],
  created: "2026-01-06T10:30:00Z",
  updated: "2026-01-06T11:45:00Z",
  isPinned: false
}
```

**CRUD Operations:**
- Create: Quick input + auto-save
- Read: List view + detail view
- Update: Edit in-place
- Delete: With confirmation

### 2. User Interface

**Layout Structure:**
```
[Header: Note Taker]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LEFT SIDEBAR (30%):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Quick Add Note]
┌─────────────────────────────┐
│ Title...                    │
├─────────────────────────────┤
│ Content (markdown)...       │
│                             │
│                             │
└─────────────────────────────┘
[Tags: #work #personal]
[Save] [Clear]

[Search & Filter]
🔍 [Search...]
[All] [#work] [#personal] [Pinned]

[Notes List]
┌─────────────────────────────┐
│ 📌 Project Meeting Notes    │
│ #work #meeting              │
│ 2 hours ago                 │
├─────────────────────────────┤
│ Shopping List               │
│ #personal                   │
│ Yesterday                   │
└─────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RIGHT MAIN AREA (70%):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[Note Detail View]

[Edit] [Delete] [📌 Pin] [Export]

Project Meeting Notes
#work #meeting

[Raw | Preview toggle]

━━━ PREVIEW MODE ━━━
Rendered markdown content with:
- Headers
- Lists
- Code blocks
- Bold/italic
- Links

━━━ EDIT MODE ━━━
Textarea with markdown

[Last updated: 2 hours ago]
```

**UI Requirements:**
- Responsive (mobile-first)
- Dark mode
- Auto-save (no save button needed)
- Instant search
- Keyboard shortcuts

### 3. Tag System

**Tag Input:**
```
Input: "work meeting urgent"
Auto-convert to: #work #meeting #urgent

Or type: #work #meeting #urgent
```

**Tag Features:**
- Auto-complete from existing tags
- Click tag to filter
- Tag cloud/list view
- Color-coded tags (optional)
- Maximum 10 tags per note

**Tag Management:**
- List all tags
- Show note count per tag
- Rename tag (updates all notes)
- Delete unused tags

### 4. Markdown Support

**Supported Syntax:**
```markdown
# Headers (h1-h6)
**bold** *italic*
- Lists
- [ ] Checkboxes
`code` and ```code blocks```
[links](url)
> Blockquotes
---
Tables (basic)
```

**Rendering:**
- Use marked.js for parsing
- DOMPurify for XSS prevention
- Syntax highlighting (optional)
- Live preview toggle

**CRITICAL:**
```javascript
// ALWAYS sanitize before rendering
const rawMarkdown = note.content;
const html = marked.parse(rawMarkdown);
const clean = DOMPurify.sanitize(html);
element.innerHTML = clean;
```

### 5. Search & Filter

**Search Capabilities:**
- Full-text search (title + content)
- Tag filter (single or multiple)
- Pinned notes filter
- Date range filter
- Sort by: created, updated, title

**Search Logic:**
```javascript
// Real-time search (debounced 300ms)
function searchNotes(query, tags) {
  return notes.filter(note => {
    const matchesText = 
      note.title.includes(query) || 
      note.content.includes(query);
    
    const matchesTags = tags.length === 0 || 
      tags.every(tag => note.tags.includes(tag));
    
    return matchesText && matchesTags;
  });
}
```

**UI:**
- Highlight search terms
- Show match count
- Clear search button
- Active filters visible

### 6. Export & Import

**Export Formats:**
```
1. JSON (all notes + metadata)
2. Markdown (single file or zip)
3. Plain text
4. HTML (rendered)
```

**Export Example:**
```javascript
// JSON export
{
  "notes": [...],
  "exported": "2026-01-06T12:00:00Z",
  "version": "1.0"
}

// Markdown export
# My Notes Export

## Work Notes

### Project Meeting Notes
#work #meeting

Content here...
```

**Import:**
- JSON import (restore backup)
- Merge or replace options

### 7. Keyboard Shortcuts

**Global:**
- `Ctrl+N`: New note
- `Ctrl+F`: Focus search
- `Esc`: Clear search/close modal
- `Ctrl+S`: Manual save (though auto-save)

**Note View:**
- `Ctrl+E`: Edit mode
- `Ctrl+P`: Toggle preview
- `Del`: Delete note (with confirm)
- `Ctrl+D`: Duplicate note

**Navigation:**
- `↑/↓`: Navigate note list
- `Enter`: Open selected note

### 8. Data Persistence

**LocalStorage Schema:**
```javascript
{
  notes: [
    {
      id: "uuid-1",
      title: "Meeting Notes",
      content: "# Agenda\n- Item 1",
      tags: ["work", "meeting"],
      created: "2026-01-06T10:00:00Z",
      updated: "2026-01-06T10:30:00Z",
      isPinned: false
    }
  ],
  tags: ["work", "personal", "meeting", "urgent"],
  settings: {
    theme: "dark",
    autoSave: true,
    defaultView: "preview"
  },
  lastBackup: "2026-01-05T12:00:00Z"
}
```

**Auto-save:**
- Debounce 1 second after typing stops
- Save on blur (focus out)
- Visual indicator (saving...)

**Backup:**
- Auto-export daily (optional)
- Manual backup button
- Import from backup

---

## File Structure

```
day5-note-taker/
├── index.html       
├── js/
│   ├── app.js       # Main logic
│   ├── notes.js     # Note CRUD
│   ├── markdown.js  # Markdown rendering
│   ├── search.js    # Search & filter
│   └── storage.js   # LocalStorage
└── docs/
    ├── PRD.md
    ├── ARCHITECTURE.md (NEW!)
    ├── IMPLEMENTATION.md
    └── PROMPTS-DAY5.md
```

---

## Implementation Sequence

**Phase 1: Basic Notes (12 min)**
1. HTML structure (sidebar + main)
2. Note creation form
3. Note list display
4. LocalStorage save/load

**Phase 2: Markdown (10 min)**
5. Integrate marked.js + DOMPurify
6. Raw/Preview toggle
7. Sanitization (XSS prevention)
8. Syntax highlighting (code blocks)

**Phase 3: Tags (10 min)**
9. Tag input parsing (#tag)
10. Tag display
11. Tag filter functionality
12. Tag management

**Phase 4: Search (8 min)**
13. Full-text search
14. Real-time filtering
15. Highlight matches
16. Sort options

**Phase 5: Advanced (10 min)**
17. Keyboard shortcuts
18. Export (JSON, Markdown)
19. Pin notes
20. Auto-save with debounce
21. Dark mode

---

## CRITICAL RULES

**IMPORTANT:**
- Markdown MUST be sanitized before rendering (XSS)
- Auto-save MUST be debounced (performance)
- Search MUST be case-insensitive
- LocalStorage MUST handle quota errors
- Tags MUST be normalized (lowercase, trim)

**YOU MUST:**
- Use DOMPurify.sanitize() ALWAYS
- Debounce auto-save (1 second)
- Validate all user input
- Handle empty states gracefully
- Test with 100+ notes (performance)

**NEVER:**
- Render user markdown without sanitization
- Use innerHTML without DOMPurify
- Block UI during save
- Allow duplicate tags
- Store passwords or sensitive data

**ALWAYS:**
- Sanitize: `DOMPurify.sanitize(marked.parse(content))`
- Normalize tags: `tag.toLowerCase().trim()`
- Show save status indicator
- Provide keyboard shortcuts
- Handle LocalStorage quota exceeded

---

## Success Criteria

**Functional:**
- [ ] Create, read, update, delete notes
- [ ] Tags work (add, filter, manage)
- [ ] Markdown renders correctly
- [ ] Search finds all matches
- [ ] Export works (JSON + Markdown)
- [ ] Auto-save works
- [ ] Keyboard shortcuts work

**Non-Functional:**
- [ ] No XSS vulnerabilities
- [ ] Smooth with 100+ notes
- [ ] Auto-save doesn't lag typing
- [ ] Search returns in < 100ms
- [ ] Mobile responsive
- [ ] Dark mode works

---

## Testing Checklist

**Markdown & Security:**
- [ ] Headers render (h1-h6)
- [ ] Lists render (ul, ol)
- [ ] Code blocks render
- [ ] XSS attempt blocked: `<script>alert('xss')</script>`
- [ ] XSS attempt blocked: `<img src=x onerror=alert(1)>`
- [ ] Links work but sanitized

**Tags:**
- [ ] Tag input: "work meeting" → #work #meeting
- [ ] Tag input: "#work #meeting" → #work #meeting
- [ ] Duplicate tags prevented
- [ ] Tag filter works (single tag)
- [ ] Tag filter works (multiple tags)
- [ ] Tag rename updates all notes

**Search:**
- [ ] Search title works
- [ ] Search content works
- [ ] Case-insensitive search
- [ ] Real-time search (< 300ms delay)
- [ ] Search + tag filter combined
- [ ] Empty search shows all

**Auto-save:**
- [ ] Saves 1 second after typing stops
- [ ] Saves on focus out
- [ ] Doesn't lag while typing
- [ ] Shows "Saving..." indicator
- [ ] Shows "Saved" confirmation

**Performance:**
- [ ] 100 notes load quickly
- [ ] Search with 100 notes < 100ms
- [ ] Typing remains smooth
- [ ] No memory leaks

**Edge Cases:**
- [ ] Empty note (title + content)
- [ ] Very long note (10,000 characters)
- [ ] Special characters in tags
- [ ] LocalStorage quota exceeded
- [ ] Invalid markdown
- [ ] Rapid typing during auto-save

---

## Bonus Features (If Time)

- [ ] Note templates
- [ ] Rich text editor mode
- [ ] Collaborative notes (future)
- [ ] Sync to cloud (future)
- [ ] Mobile app export
- [ ] Custom themes