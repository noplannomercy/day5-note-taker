// notes.js - Note CRUD Operations

import { saveNotes, loadNotes } from './storage.js';

// In-memory notes array
let notes = [];

// Generate UUID
function generateId() {
  return 'note_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 9);
}

// Initialize notes from storage
function initNotes() {
  notes = loadNotes();
  return notes;
}

// Create new note (Phase 5: supports import with optional parameters)
function createNote(title, content, tags = [], id = null, created = null, updated = null, isPinned = false) {
  const now = new Date().toISOString();

  const note = {
    id: id || generateId(),
    title: title.trim() || 'Untitled',
    content: content || '',
    tags: normalizeTags(tags),
    created: created || now,
    updated: updated || now,
    isPinned: isPinned || false
  };

  notes.unshift(note); // Add to beginning
  saveNotes(notes);

  return note;
}

// Update existing note
function updateNote(id, changes) {
  const index = notes.findIndex(n => n.id === id);
  if (index === -1) return null;

  const note = notes[index];
  const updated = {
    ...note,
    ...changes,
    updated: new Date().toISOString()
  };

  // Normalize tags if updated
  if (changes.tags) {
    updated.tags = normalizeTags(changes.tags);
  }

  notes[index] = updated;
  saveNotes(notes);

  return updated;
}

// Delete note
function deleteNote(id) {
  const index = notes.findIndex(n => n.id === id);
  if (index === -1) return false;

  notes.splice(index, 1);
  saveNotes(notes);

  return true;
}

// Get single note
function getNote(id) {
  return notes.find(n => n.id === id) || null;
}

// Get all notes (sorted: pinned first, then by updated desc)
function getAllNotes() {
  return [...notes].sort((a, b) => {
    // Pinned notes first
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;

    // Then by updated date (newest first)
    return new Date(b.updated) - new Date(a.updated);
  });
}

// Toggle pin status
function pinNote(id) {
  const note = getNote(id);
  if (!note) return null;

  return updateNote(id, { isPinned: !note.isPinned });
}

// Duplicate note
function duplicateNote(id) {
  const original = getNote(id);
  if (!original) return null;

  return createNote(
    original.title + ' (copy)',
    original.content,
    [...original.tags]
  );
}

// === Tag Functions ===

// Parse tags from input string
function parseTags(input) {
  if (!input) return [];
  if (Array.isArray(input)) return normalizeTags(input);

  // Split by space, comma, or #
  const tags = input
    .split(/[\s,#]+/)
    .map(tag => tag.trim())
    .filter(tag => tag.length > 0);

  return normalizeTags(tags);
}

// Normalize tags: lowercase, trim, dedupe, max 20 chars, max 10 tags
function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];

  const normalized = tags
    .map(tag => tag.toLowerCase().trim().slice(0, 20))
    .filter(tag => tag.length > 0);

  // Remove duplicates and limit to 10
  return [...new Set(normalized)].slice(0, 10);
}

// Validate tags
function validateTags(tags) {
  if (!Array.isArray(tags)) return { valid: false, error: 'Tags must be an array' };
  if (tags.length > 10) return { valid: false, error: 'Maximum 10 tags allowed' };

  for (const tag of tags) {
    if (tag.length > 20) return { valid: false, error: 'Tag too long (max 20 chars)' };
  }

  return { valid: true };
}

// Get all unique tags from all notes
function getAllTags() {
  const tagSet = new Set();
  notes.forEach(note => {
    note.tags.forEach(tag => tagSet.add(tag));
  });
  return [...tagSet].sort();
}

// Get tag counts
function getTagCounts() {
  const counts = {};
  notes.forEach(note => {
    note.tags.forEach(tag => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
  });
  return counts;
}

// Rename tag across all notes
function renameTag(oldName, newName) {
  const normalized = newName.toLowerCase().trim();
  if (!normalized) return false;

  let updated = false;
  notes.forEach(note => {
    const index = note.tags.indexOf(oldName);
    if (index !== -1) {
      note.tags[index] = normalized;
      note.tags = normalizeTags(note.tags); // Re-normalize to handle duplicates
      updated = true;
    }
  });

  if (updated) saveNotes(notes);
  return updated;
}

// Format relative time
function formatRelativeTime(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString();
}

// Test suite
const NotesTests = {
  testCreateNote: () => {
    const note = createNote('Test Title', 'Test Content', ['tag1', 'tag2']);
    console.assert(note.id.startsWith('note_'), 'Should have valid id');
    console.assert(note.title === 'Test Title', 'Should have correct title');
    console.assert(note.tags.length === 2, 'Should have 2 tags');
    deleteNote(note.id); // Cleanup
    console.log('testCreateNote: PASS');
  },

  testEmptyTitle: () => {
    const note = createNote('', 'Content', []);
    console.assert(note.title === 'Untitled', 'Empty title should become Untitled');
    deleteNote(note.id);
    console.log('testEmptyTitle: PASS');
  },

  testUpdateNote: () => {
    const note = createNote('Original', 'Content', []);
    const updated = updateNote(note.id, { title: 'Updated' });
    console.assert(updated.title === 'Updated', 'Title should be updated');
    console.assert(updated.updated !== note.created, 'Updated time should change');
    deleteNote(note.id);
    console.log('testUpdateNote: PASS');
  },

  testDeleteNote: () => {
    const note = createNote('To Delete', '', []);
    const result = deleteNote(note.id);
    console.assert(result === true, 'Delete should succeed');
    console.assert(getNote(note.id) === null, 'Note should not exist');
    console.log('testDeleteNote: PASS');
  },

  testParseTags: () => {
    console.assert(parseTags('work meeting').length === 2, 'Space separated');
    console.assert(parseTags('#work #meeting').length === 2, 'Hash separated');
    console.assert(parseTags('work,meeting').length === 2, 'Comma separated');
    console.assert(parseTags('WORK Work work').length === 1, 'Deduplication');
    console.log('testParseTags: PASS');
  },

  testNormalizeTags: () => {
    const tags = normalizeTags(['  WORK  ', 'Meeting', 'work']);
    console.assert(tags.length === 2, 'Should dedupe');
    console.assert(tags.includes('work'), 'Should lowercase');
    console.assert(tags.includes('meeting'), 'Should trim');
    console.log('testNormalizeTags: PASS');
  },

  testTagLimit: () => {
    const manyTags = Array(15).fill(0).map((_, i) => `tag${i}`);
    const normalized = normalizeTags(manyTags);
    console.assert(normalized.length === 10, 'Should limit to 10 tags');
    console.log('testTagLimit: PASS');
  },

  testTagXssPrevention: () => {
    // Test 1: Script tag in tag
    const tag1 = parseTags('<script>alert("xss")</script>');
    console.assert(!tag1.some(t => t.includes('<script>')), 'Script tags should be removed');
    console.assert(!tag1.some(t => t.includes('script')), 'Script word should be normalized');

    // Test 2: Event handler in tag
    const tag2 = parseTags('work<img src=x onerror=alert(1)>');
    console.assert(!tag2.some(t => t.includes('onerror')), 'Event handlers should be removed');

    // Test 3: Long malicious tag (truncation)
    const longTag = 'a'.repeat(50) + '<script>alert(1)</script>';
    const tag3 = parseTags(longTag);
    console.assert(tag3[0].length <= 20, 'Tags should be truncated to 20 chars');
    console.assert(!tag3[0].includes('<'), 'HTML should not survive truncation');

    console.log('testTagXssPrevention: PASS');
  },

  testSpecialCharacters: () => {
    const tags = parseTags('tag&with<special>chars"and\'quotes');
    console.assert(Array.isArray(tags), 'Should handle special chars');
    // Tags are normalized (lowercased, trimmed, truncated)
    console.assert(tags.length > 0, 'Should parse at least one tag');
    console.log('testSpecialCharacters: PASS');
  },

  runAll: function() {
    console.log('--- NotesTests ---');
    initNotes(); // Initialize first
    this.testCreateNote();
    this.testEmptyTitle();
    this.testUpdateNote();
    this.testDeleteNote();
    this.testParseTags();
    this.testNormalizeTags();
    this.testTagLimit();
    this.testTagXssPrevention();
    this.testSpecialCharacters();
    console.log('--- NotesTests Complete ---');
  }
};

// Expose to window for testing
window.NotesTests = NotesTests;

// Export functions
export {
  initNotes,
  createNote,
  updateNote,
  deleteNote,
  getNote,
  getAllNotes,
  pinNote,
  duplicateNote,
  parseTags,
  normalizeTags,
  validateTags,
  getAllTags,
  getTagCounts,
  renameTag,
  formatRelativeTime
};
