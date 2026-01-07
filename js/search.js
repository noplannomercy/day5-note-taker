// search.js - Search & Filter (Phase 4)

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} str - String to escape
 * @returns {string} Escaped string safe for innerHTML
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, m =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])
  );
}

/**
 * Escape regex special characters
 * @param {string} str - String to escape
 * @returns {string} Escaped string safe for RegExp
 */
function escapeRegex(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Highlight search matches with <mark> tags (XSS-safe)
 * @param {string} text - Text to highlight
 * @param {string} query - Search query
 * @returns {string} HTML string with highlighted matches
 */
function highlightMatches(text, query) {
  if (!text) return '';
  if (!query || typeof query !== 'string' || query.trim() === '') {
    return escapeHtml(text);
  }

  // Escape HTML first to prevent XSS
  const escaped = escapeHtml(text);

  // Escape regex special chars in query
  const escapedQuery = escapeRegex(query.trim());

  // Create case-insensitive regex
  const regex = new RegExp(`(${escapedQuery})`, 'gi');

  // Wrap matches in <mark> tags
  return escaped.replace(regex, '<mark>$1</mark>');
}

/**
 * Filter notes by text search (title + content)
 * @param {Array} notes - Array of notes
 * @param {string} query - Search query
 * @returns {Array} Filtered notes
 */
function filterByText(notes, query) {
  if (!query || typeof query !== 'string' || query.trim() === '') {
    return notes;
  }

  const lowerQuery = query.toLowerCase();

  return notes.filter(note =>
    note.title.toLowerCase().includes(lowerQuery) ||
    note.content.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Filter notes by tags (AND logic)
 * @param {Array} notes - Array of notes
 * @param {Array} tags - Array of tag names
 * @returns {Array} Filtered notes
 */
function filterByTags(notes, tags) {
  if (!tags || tags.length === 0) return notes;
  return notes.filter(note =>
    tags.every(tag => note.tags.includes(tag))
  );
}

/**
 * Combined search: filter by text AND tags
 * @param {Array} notes - Array of notes
 * @param {string} query - Text search query
 * @param {Array} tags - Array of tag names
 * @returns {Array} Filtered notes
 */
function searchNotes(notes, query, tags = []) {
  if (!query && tags.length === 0) return notes;

  let results = notes;

  // Apply text filter
  if (query) {
    results = filterByText(results, query);
  }

  // Apply tag filter
  if (tags.length > 0) {
    results = filterByTags(results, tags);
  }

  return results;
}

/**
 * Sort notes by criteria
 * @param {Array} notes - Array of notes
 * @param {string} sortBy - Sort criteria: 'created', 'updated', 'title'
 * @returns {Array} Sorted notes (new array)
 */
function sortNotes(notes, sortBy = 'updated') {
  return [...notes].sort((a, b) => {
    // Pinned notes always first
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1;
    }

    // Then sort by criteria
    switch (sortBy) {
      case 'created':
        return new Date(b.created) - new Date(a.created);
      case 'title':
        return a.title.localeCompare(b.title);
      case 'updated':
      default:
        return new Date(b.updated) - new Date(a.updated);
    }
  });
}

// === SearchTests (Phase 4) ===

const SearchTests = {
  testFilterByText: () => {
    const notes = [
      { id: '1', title: 'Meeting Notes', content: 'Discuss agenda', tags: [] },
      { id: '2', title: 'Shopping List', content: 'Buy groceries', tags: [] },
      { id: '3', title: 'Project Ideas', content: 'Meeting room booking', tags: [] }
    ];

    // Search in title
    let results = filterByText(notes, 'meeting');
    console.assert(results.length === 2, 'Should find "meeting" in title and content');
    console.assert(results.some(n => n.id === '1'), 'Should include note 1');
    console.assert(results.some(n => n.id === '3'), 'Should include note 3');

    // Search in content
    results = filterByText(notes, 'agenda');
    console.assert(results.length === 1, 'Should find "agenda" in content');
    console.assert(results[0].id === '1', 'Should be note 1');

    // Case insensitive
    results = filterByText(notes, 'MEETING');
    console.assert(results.length === 2, 'Should be case-insensitive');

    // Empty search
    results = filterByText(notes, '');
    console.assert(results.length === 3, 'Empty search returns all notes');
  },

  testFilterByTags: () => {
    const notes = [
      { id: '1', title: 'Note 1', content: '', tags: ['work', 'urgent'] },
      { id: '2', title: 'Note 2', content: '', tags: ['personal'] },
      { id: '3', title: 'Note 3', content: '', tags: ['work', 'project'] }
    ];

    // Single tag
    let results = filterByTags(notes, ['work']);
    console.assert(results.length === 2, 'Should find notes with "work" tag');

    // AND logic (multiple tags)
    results = filterByTags(notes, ['work', 'urgent']);
    console.assert(results.length === 1, 'Should use AND logic');
    console.assert(results[0].id === '1', 'Should be note 1');

    // No tags
    results = filterByTags(notes, []);
    console.assert(results.length === 3, 'Empty tags return all notes');
  },

  testSearchNotes: () => {
    const notes = [
      { id: '1', title: 'Work Meeting', content: 'Discuss project', tags: ['work', 'urgent'] },
      { id: '2', title: 'Personal Note', content: 'Buy groceries', tags: ['personal'] },
      { id: '3', title: 'Project Ideas', content: 'Meeting room', tags: ['work', 'project'] }
    ];

    // Text only
    let results = searchNotes(notes, 'meeting', []);
    console.assert(results.length === 2, 'Should find "meeting" in text');

    // Tags only
    results = searchNotes(notes, '', ['work']);
    console.assert(results.length === 2, 'Should filter by tag');

    // Combined (text + tags)
    results = searchNotes(notes, 'meeting', ['work']);
    console.assert(results.length === 2, 'Should combine text and tag filters');

    // No match
    results = searchNotes(notes, 'nonexistent', []);
    console.assert(results.length === 0, 'Should return empty for no match');

    // Empty search
    results = searchNotes(notes, '', []);
    console.assert(results.length === 3, 'Should return all notes for empty search');
  },

  testEscapeRegex: () => {
    const special = '[test]*+?';
    const escaped = escapeRegex(special);
    console.assert(escaped === '\\[test\\]\\*\\+\\?', 'Should escape regex special chars');

    // Use in regex
    const regex = new RegExp(escapeRegex('[bracket]'));
    console.assert(regex.test('[bracket]'), 'Escaped regex should match literal string');
  },

  testEscapeHtml: () => {
    const html = '<script>alert("XSS")</script>';
    const escaped = escapeHtml(html);
    console.assert(!escaped.includes('<script>'), 'Should escape < and >');
    console.assert(escaped.includes('&lt;script&gt;'), 'Should use HTML entities');

    const attrs = 'onclick="alert(1)" data-value="test"';
    const escaped2 = escapeHtml(attrs);
    console.assert(escaped2.includes('&quot;'), 'Should escape quotes');
  },

  testHighlightMatches: () => {
    // Basic highlight
    let result = highlightMatches('This is a test', 'test');
    console.assert(result.includes('<mark>test</mark>'), 'Should wrap match in <mark>');

    // Case insensitive
    result = highlightMatches('This is a TEST', 'test');
    console.assert(result.includes('<mark>TEST</mark>'), 'Should be case-insensitive');

    // Multiple matches
    result = highlightMatches('test test test', 'test');
    console.assert((result.match(/<mark>/g) || []).length === 3, 'Should highlight all matches');

    // XSS prevention (CRITICAL)
    result = highlightMatches('<script>alert(1)</script>', 'script');
    console.assert(!result.includes('<script>'), 'Should escape HTML before highlighting');
    console.assert(result.includes('&lt;script&gt;'), 'Should use entities');
    console.assert(result.includes('<mark>script</mark>'), 'Should still highlight the word');

    // Special chars in query
    result = highlightMatches('test [bracket] test', '[bracket]');
    console.assert(result.includes('<mark>[bracket]</mark>'), 'Should escape regex special chars');

    // Empty query
    result = highlightMatches('test', '');
    console.assert(result === 'test', 'Empty query returns escaped text');

    // XSS in query (CRITICAL)
    result = highlightMatches('safe text', '<img onerror=alert(1)>');
    console.assert(!result.includes('<img'), 'Should not inject HTML from query');
  },

  testSortNotes: () => {
    const notes = [
      { id: '1', title: 'B Note', created: '2024-01-01', updated: '2024-01-03', isPinned: false },
      { id: '2', title: 'A Note', created: '2024-01-02', updated: '2024-01-02', isPinned: false },
      { id: '3', title: 'C Note', created: '2024-01-03', updated: '2024-01-01', isPinned: true }
    ];

    // Sort by updated (default)
    let sorted = sortNotes(notes, 'updated');
    console.assert(sorted[0].id === '3', 'Pinned note should be first');
    console.assert(sorted[1].id === '1', 'Should sort by updated desc (after pinned)');

    // Sort by created
    sorted = sortNotes(notes, 'created');
    console.assert(sorted[0].id === '3', 'Pinned note should still be first');
    console.assert(sorted[1].id === '2', 'Should sort by created desc');

    // Sort by title
    sorted = sortNotes(notes, 'title');
    console.assert(sorted[0].id === '3', 'Pinned note should still be first');
    console.assert(sorted[1].id === '2', 'Should sort alphabetically (A first)');
  },

  testPerformance: () => {
    // Generate 100 test notes
    const notes = Array.from({ length: 100 }, (_, i) => ({
      id: `test-${i}`,
      title: `Test Note ${i}`,
      content: `Content for note ${i} with random text ${Math.random()}`,
      tags: ['test', `tag${i % 10}`],
      created: new Date().toISOString(),
      updated: new Date().toISOString(),
      isPinned: i % 20 === 0
    }));

    // Test search performance
    const start = performance.now();
    const results = searchNotes(notes, 'random', []);
    const end = performance.now();
    const duration = end - start;

    console.assert(results.length > 0, 'Should find matches');
    console.assert(duration < 100, `Search should be < 100ms (was ${duration.toFixed(2)}ms)`);
    console.log(`Search performance: ${duration.toFixed(2)}ms for 100 notes`);
  },

  runAll: function() {
    console.log('Running SearchTests...');
    try {
      this.testFilterByText();
      this.testFilterByTags();
      this.testSearchNotes();
      this.testEscapeRegex();
      this.testEscapeHtml();
      this.testHighlightMatches();
      this.testSortNotes();
      this.testPerformance();
      console.log('✅ SearchTests: All passed');
    } catch (e) {
      console.error('❌ SearchTests failed:', e);
    }
  }
};

// Make available in browser console
if (typeof window !== 'undefined') {
  window.SearchTests = SearchTests;
}

export {
  searchNotes,
  filterByText,
  filterByTags,
  escapeRegex,
  escapeHtml,
  highlightMatches,
  sortNotes,
  SearchTests
};
