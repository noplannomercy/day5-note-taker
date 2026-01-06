// search.js - Search & Filter (Phase 4)
// Placeholder for Phase 1

// Basic search function (will be enhanced in Phase 4)
function searchNotes(notes, query, tags = []) {
  if (!query && tags.length === 0) return notes;

  const lowerQuery = (query || '').toLowerCase();

  return notes.filter(note => {
    // Text match
    const matchesText = !lowerQuery ||
      note.title.toLowerCase().includes(lowerQuery) ||
      note.content.toLowerCase().includes(lowerQuery);

    // Tag match (AND logic)
    const matchesTags = tags.length === 0 ||
      tags.every(tag => note.tags.includes(tag));

    return matchesText && matchesTags;
  });
}

// Filter by tags
function filterByTags(notes, tags) {
  if (!tags || tags.length === 0) return notes;
  return notes.filter(note =>
    tags.every(tag => note.tags.includes(tag))
  );
}

// Sort notes
function sortNotes(notes, sortBy = 'updated') {
  return [...notes].sort((a, b) => {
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

export { searchNotes, filterByTags, sortNotes };
