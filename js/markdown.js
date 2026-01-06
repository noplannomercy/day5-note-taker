// markdown.js - Markdown Rendering (Phase 2)
// Placeholder for Phase 1

// Basic text escape for Phase 1 (will be replaced in Phase 2)
function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Placeholder render function (will use marked.js + DOMPurify in Phase 2)
function renderMarkdown(content) {
  // For Phase 1, just escape HTML and convert newlines
  if (!content) return '';
  return escapeHtml(content).replace(/\n/g, '<br>');
}

export { renderMarkdown, escapeHtml };
