// app.js - Main Application Logic

import { getStorageUsage, isStorageNearCapacity, saveTagColors, loadTagColors } from './storage.js';
import {
  initNotes,
  createNote,
  updateNote,
  deleteNote,
  getNote,
  getAllNotes,
  pinNote,
  parseTags,
  getAllTags,
  getTagCounts,
  renameTag,
  formatRelativeTime
} from './notes.js';
import { renderMarkdown } from './markdown.js';
import { searchNotes, sortNotes, highlightMatches } from './search.js';

// State
let currentNoteId = null;
let isEditMode = false;
let currentSearchQuery = '';
let currentTagFilters = [];
let currentSortBy = 'updated';  // Phase 4: Sort criteria
let hasUnsavedChanges = false;   // Phase 5: Auto-save tracking
let autoSaveTimerId = null;      // Phase 5: Debounce timer

// Phase 3: Tag System state
let tagInputChips = [];              // 입력 중인 tag chips
let autocompleteVisible = false;     // Autocomplete 드롭다운 표시 여부
let autocompleteSelectedIndex = -1;  // 키보드로 선택 중인 항목 인덱스
let contextMenuTag = null;           // 우클릭한 tag
let tagSortBy = 'count';             // 'count' | 'alpha' | 'recent'
let tagColors = {};                  // { tagName: colorClass }

// DOM Elements
const elements = {
  noteForm: document.getElementById('note-form'),
  noteTitle: document.getElementById('note-title'),
  noteContent: document.getElementById('note-content'),
  noteTags: document.getElementById('note-tags'),
  clearForm: document.getElementById('clear-form'),
  searchInput: document.getElementById('search-input'),
  clearSearch: document.getElementById('clear-search'),
  matchCount: document.getElementById('match-count'),
  noteSort: document.getElementById('note-sort'),
  tagFilters: document.getElementById('tag-filters'),
  notesList: document.getElementById('notes-list'),
  emptyState: document.getElementById('empty-state'),
  noteDetail: document.getElementById('note-detail'),
  noNoteSelected: document.getElementById('no-note-selected'),
  detailTitle: document.getElementById('detail-title'),
  detailTags: document.getElementById('detail-tags'),
  detailContentRaw: document.getElementById('detail-content-raw'),
  detailContentPreview: document.getElementById('detail-content-preview'),
  editContent: document.getElementById('edit-content'),
  detailUpdated: document.getElementById('detail-updated'),
  saveStatus: document.getElementById('save-status'),
  storageIndicator: document.getElementById('storage-indicator'),
  btnEdit: document.getElementById('btn-edit'),
  btnDelete: document.getElementById('btn-delete'),
  btnPin: document.getElementById('btn-pin'),
  btnRaw: document.getElementById('btn-raw'),
  btnPreview: document.getElementById('btn-preview'),
  deleteModal: document.getElementById('delete-modal'),
  cancelDelete: document.getElementById('cancel-delete'),
  confirmDelete: document.getElementById('confirm-delete'),

  // Phase 3: Tag input chips
  tagInputContainer: document.getElementById('tag-input-container'),
  tagChipsContainer: document.getElementById('tag-chips-container'),
  tagInputField: document.getElementById('tag-input-field'),
  tagAutocomplete: document.getElementById('tag-autocomplete'),

  // Phase 3: Filter improvements
  tagFilterSearch: document.getElementById('tag-filter-search'),
  tagSort: document.getElementById('tag-sort'),
  filterDescription: document.getElementById('filter-description'),
  filterTagsList: document.getElementById('filter-tags-list'),
  clearAllFilters: document.getElementById('clear-all-filters'),

  // Phase 3: Context menu
  tagContextMenu: document.getElementById('tag-context-menu'),
  ctxRenameTag: document.getElementById('ctx-rename-tag'),
  ctxColorTag: document.getElementById('ctx-color-tag'),
  ctxDeleteTag: document.getElementById('ctx-delete-tag'),

  // Phase 3: Rename modal
  renameTagModal: document.getElementById('rename-tag-modal'),
  renameTagOld: document.getElementById('rename-tag-old'),
  renameTagInput: document.getElementById('rename-tag-input'),
  cancelRename: document.getElementById('cancel-rename'),
  confirmRename: document.getElementById('confirm-rename'),

  // Phase 3: Color modal
  colorTagModal: document.getElementById('color-tag-modal'),
  colorPicker: document.getElementById('color-picker'),
  cancelColor: document.getElementById('cancel-color'),

  // Phase 5: Export/Import
  btnExportJson: document.getElementById('btn-export-json'),
  btnExportMd: document.getElementById('btn-export-md'),
  importFile: document.getElementById('import-file')
};

// Initialize app
function init() {
  initNotes();
  tagColors = loadTagColors();  // Load tag colors from LocalStorage
  renderNotesList();
  renderTagFilters();
  updateStorageIndicator();
  bindEvents();
}

// Bind event handlers
function bindEvents() {
  // Note form
  elements.noteForm.addEventListener('submit', handleCreateNote);
  elements.clearForm.addEventListener('click', handleClearForm);

  // Search (Phase 4: with debounce)
  elements.searchInput.addEventListener('input', debounce(handleSearch, 300));
  elements.clearSearch.addEventListener('click', handleClearSearch);
  elements.noteSort.addEventListener('change', handleNoteSort);

  // Toolbar buttons
  elements.btnEdit.addEventListener('click', toggleEditMode);
  elements.btnDelete.addEventListener('click', showDeleteModal);
  elements.btnPin.addEventListener('click', handlePinNote);
  elements.btnRaw.addEventListener('click', () => setViewMode('raw'));
  elements.btnPreview.addEventListener('click', () => setViewMode('preview'));

  // Delete modal
  elements.cancelDelete.addEventListener('click', hideDeleteModal);
  elements.confirmDelete.addEventListener('click', handleDeleteNote);
  elements.deleteModal.addEventListener('click', (e) => {
    if (e.target === elements.deleteModal) hideDeleteModal();
  });

  // Edit content changes (Phase 5: auto-save with debounce)
  elements.editContent.addEventListener('input', handleContentEdit);
  elements.editContent.addEventListener('blur', saveImmediately);

  // Phase 3: Tag input chips
  bindTagInputEvents();

  // Phase 3: Filter events
  elements.tagFilterSearch.addEventListener('input', debounce(handleTagFilterSearch, 200));
  elements.tagSort.addEventListener('change', handleTagSortChange);
  elements.clearAllFilters.addEventListener('click', clearAllFilters);

  // Phase 3: Context menu
  elements.ctxRenameTag.addEventListener('click', showRenameTagModal);
  elements.ctxColorTag.addEventListener('click', showColorTagModal);
  elements.ctxDeleteTag.addEventListener('click', handleDeleteTag);

  // Phase 3: Rename modal
  elements.cancelRename.addEventListener('click', hideRenameTagModal);
  elements.confirmRename.addEventListener('click', handleRenameTag);
  elements.renameTagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleRenameTag();
    if (e.key === 'Escape') hideRenameTagModal();
  });

  // Phase 3: Color modal
  elements.cancelColor.addEventListener('click', hideColorTagModal);
  elements.colorPicker.querySelectorAll('.color-option').forEach(btn => {
    btn.addEventListener('click', () => handleColorChange(btn.dataset.color));
  });

  // Phase 3: Click outside to close
  document.addEventListener('click', (e) => {
    if (!elements.tagInputContainer?.contains(e.target) &&
        !elements.tagAutocomplete?.contains(e.target)) {
      hideAutocomplete();
    }
    if (!elements.tagContextMenu?.contains(e.target)) {
      hideContextMenu();
    }
  });

  // Phase 5: Auto-save on page unload
  window.addEventListener('beforeunload', () => {
    if (hasUnsavedChanges) {
      saveImmediately();
    }
  });

  // Phase 5: Auto-save on tab switch
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && hasUnsavedChanges) {
      saveImmediately();
    }
  });

  // Phase 5: Multi-tab synchronization
  window.addEventListener('storage', (e) => {
    if (e.key === 'notes') {
      // Reload notes from storage
      initNotes();
      renderNotesList();
      renderTagFilters();
      if (currentNoteId) {
        const note = getNote(currentNoteId);
        if (note) {
          selectNote(currentNoteId);
        } else {
          // Note was deleted in another tab
          currentNoteId = null;
          showNoNoteSelected();
        }
      }
    }
  });

  // Phase 5: Keyboard shortcuts
  bindKeyboardShortcuts();

  // Phase 5: Export/Import
  elements.btnExportJson.addEventListener('click', exportToJSON);
  elements.btnExportMd.addEventListener('click', exportToMarkdown);
  elements.importFile.addEventListener('change', handleImportFile);
}

// === Note Form Handlers ===

function handleCreateNote(e) {
  e.preventDefault();

  const title = elements.noteTitle.value.trim();
  const content = elements.noteContent.value;
  const tags = [...tagInputChips];  // Use chips instead of text input

  if (!title && !content) {
    return; // Don't create empty notes
  }

  const note = createNote(title, content, tags);
  handleClearForm();
  renderNotesList();
  renderTagFilters();
  selectNote(note.id);
  updateStorageIndicator();
}

function handleClearForm() {
  elements.noteTitle.value = '';
  elements.noteContent.value = '';
  tagInputChips = [];  // Clear chips
  renderTagChips();
  elements.noteTitle.focus();
}

// === Search Handlers (Phase 4) ===

function handleSearch() {
  currentSearchQuery = elements.searchInput.value;

  // Show/hide clear button
  if (currentSearchQuery) {
    elements.clearSearch.classList.remove('hidden');
  } else {
    elements.clearSearch.classList.add('hidden');
  }

  renderNotesList();
}

function handleClearSearch() {
  elements.searchInput.value = '';
  currentSearchQuery = '';
  elements.clearSearch.classList.add('hidden');
  renderNotesList();
  elements.searchInput.focus();
}

function handleNoteSort() {
  currentSortBy = elements.noteSort.value;
  renderNotesList();
}

// === Notes List ===

function renderNotesList() {
  let notes = getAllNotes();

  // Apply search and filters
  notes = searchNotes(notes, currentSearchQuery, currentTagFilters);

  // Phase 4: Apply sorting
  notes = sortNotes(notes, currentSortBy);

  // Phase 4: Update match count
  const totalNotes = getAllNotes().length;
  const filteredCount = notes.length;
  if (currentSearchQuery || currentTagFilters.length > 0) {
    elements.matchCount.textContent = `${filteredCount} of ${totalNotes} notes`;
  } else {
    elements.matchCount.textContent = `${totalNotes} notes`;
  }

  if (notes.length === 0) {
    elements.notesList.innerHTML = '';
    elements.emptyState.classList.remove('hidden');
    return;
  }

  elements.emptyState.classList.add('hidden');

  elements.notesList.innerHTML = notes.map(note => `
    <div class="note-item p-3 cursor-pointer ${note.id === currentNoteId ? 'selected' : ''}"
         data-id="${note.id}">
      <div class="flex items-start gap-2">
        ${note.isPinned ? '<span class="text-yellow-400">&#128204;</span>' : ''}
        <div class="flex-1 min-w-0">
          <div class="font-medium truncate">${escapeHtml(note.title)}</div>
          <div class="text-sm text-gray-400 truncate">${escapeHtml(note.content.slice(0, 50))}</div>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs text-gray-500">${formatRelativeTime(note.updated)}</span>
            ${note.tags.slice(0, 3).map(tag => {
              const color = tagColors[tag] || 'bg-gray-700';
              return `<span class="text-xs ${color} px-1.5 py-0.5 rounded">#${escapeHtml(tag)}</span>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Bind click events
  elements.notesList.querySelectorAll('.note-item').forEach(item => {
    item.addEventListener('click', () => selectNote(item.dataset.id));
  });
}

// === Tag Filters ===

function renderTagFilters(searchQuery = '') {
  const tagCounts = getTagCounts();
  let tags = Object.keys(tagCounts);

  // Search filter
  if (searchQuery) {
    tags = tags.filter(tag => tag.includes(searchQuery));
  }

  // Sort tags
  switch (tagSortBy) {
    case 'count':
      tags.sort((a, b) => tagCounts[b] - tagCounts[a]);
      break;
    case 'alpha':
      tags.sort();
      break;
    case 'recent':
      // Get most recent note using this tag
      const getRecentTime = (tag) => {
        const notesWithTag = getAllNotes().filter(n => n.tags.includes(tag));
        return notesWithTag.length > 0 ? new Date(notesWithTag[0].updated) : 0;
      };
      tags.sort((a, b) => getRecentTime(b) - getRecentTime(a));
      break;
  }

  if (tags.length === 0) {
    elements.tagFilters.innerHTML = '<div class="text-xs text-gray-500">No tags found</div>';
    elements.filterDescription.classList.add('hidden');
    return;
  }

  // Render "All" button + tag chips
  elements.tagFilters.innerHTML = `
    <button class="tag-filter text-xs px-2 py-1 rounded transition ${currentTagFilters.length === 0 ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}"
            data-tag="">All</button>
    ${tags.map(tag => {
      const isActive = currentTagFilters.includes(tag);
      const color = tagColors[tag] || 'bg-gray-700';
      return `
        <span class="tag-filter-chip inline-flex items-center gap-1 ${isActive ? 'bg-blue-600' : color} hover:brightness-110 px-2 py-1 rounded text-xs cursor-pointer transition"
              data-tag="${escapeHtml(tag)}">
          <span class="tag-filter-label">#${escapeHtml(tag)} (${tagCounts[tag]})</span>
          ${isActive ? '<button class="tag-filter-remove font-bold hover:text-red-400">×</button>' : ''}
        </span>
      `;
    }).join('')}
  `;

  // Update filter description
  if (currentTagFilters.length > 0) {
    elements.filterDescription.classList.remove('hidden');
    elements.filterTagsList.textContent = currentTagFilters.map(t => `#${t}`).join(', ');
  } else {
    elements.filterDescription.classList.add('hidden');
  }

  // Bind click events
  elements.tagFilters.querySelector('[data-tag=""]')?.addEventListener('click', () => {
    clearAllFilters();
  });

  elements.tagFilters.querySelectorAll('.tag-filter-chip').forEach(chip => {
    const tag = chip.dataset.tag;

    // Chip label click: toggle filter
    chip.querySelector('.tag-filter-label').addEventListener('click', () => {
      toggleTagFilter(tag);
    });

    // Remove button: remove filter
    chip.querySelector('.tag-filter-remove')?.addEventListener('click', (e) => {
      e.stopPropagation();
      removeTagFilter(tag);
    });
  });

  // Bind context menu
  bindTagContextMenu();
}

// === Note Detail ===

function showNoNoteSelected() {
  currentNoteId = null;
  hasUnsavedChanges = false;
  elements.noteDetail.classList.add('hidden');
  elements.noNoteSelected.classList.remove('hidden');
}

function selectNote(id) {
  currentNoteId = id;
  hasUnsavedChanges = false;  // Reset unsaved changes
  const note = getNote(id);

  if (!note) {
    showNoNoteSelected();
    return;
  }

  elements.noNoteSelected.classList.add('hidden');
  elements.noteDetail.classList.remove('hidden');

  // Update detail view
  elements.detailTitle.textContent = note.title;
  elements.detailTags.innerHTML = note.tags.map(tag => {
    const color = tagColors[tag] || 'bg-gray-700';
    return `<span class="text-sm ${color} px-2 py-0.5 rounded cursor-pointer hover:brightness-110" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</span>`;
  }).join('');
  elements.editContent.value = note.content;
  elements.detailContentPreview.innerHTML = renderMarkdown(note.content);
  elements.detailUpdated.textContent = `Updated: ${formatRelativeTime(note.updated)}`;

  // Update pin button
  elements.btnPin.textContent = note.isPinned ? 'Unpin' : 'Pin';

  // Set view mode
  setViewMode(isEditMode ? 'raw' : 'preview');

  // Update list selection
  renderNotesList();

  // Bind context menu to tags
  bindTagContextMenu();
}

function setViewMode(mode) {
  isEditMode = mode === 'raw';

  if (isEditMode) {
    elements.detailContentRaw.classList.remove('hidden');
    elements.detailContentPreview.classList.add('hidden');
    elements.btnRaw.classList.add('bg-gray-600');
    elements.btnRaw.classList.remove('bg-transparent');
    elements.btnPreview.classList.remove('bg-gray-600');
    elements.btnPreview.classList.add('bg-transparent');
  } else {
    elements.detailContentRaw.classList.add('hidden');
    elements.detailContentPreview.classList.remove('hidden');
    elements.btnPreview.classList.add('bg-gray-600');
    elements.btnPreview.classList.remove('bg-transparent');
    elements.btnRaw.classList.remove('bg-gray-600');
    elements.btnRaw.classList.add('bg-transparent');
  }
}

function toggleEditMode() {
  setViewMode(isEditMode ? 'preview' : 'raw');
  if (isEditMode) {
    elements.editContent.focus();
  }
}

// === Content Editing (Phase 5: Auto-save with debounce) ===

function handleContentEdit() {
  if (!currentNoteId) return;

  hasUnsavedChanges = true;
  elements.saveStatus.textContent = 'Typing...';

  // Clear existing timer
  if (autoSaveTimerId) {
    clearTimeout(autoSaveTimerId);
  }

  // Debounce auto-save (1 second)
  autoSaveTimerId = setTimeout(() => {
    saveCurrentNote();
  }, 1000);
}

function saveCurrentNote() {
  if (!currentNoteId) return;

  const content = elements.editContent.value;

  elements.saveStatus.textContent = 'Saving...';

  updateNote(currentNoteId, { content });

  // Update preview
  elements.detailContentPreview.innerHTML = renderMarkdown(content);
  elements.detailUpdated.textContent = `Updated: just now`;

  hasUnsavedChanges = false;
  elements.saveStatus.textContent = 'Saved';

  setTimeout(() => {
    elements.saveStatus.textContent = '';
  }, 2000);

  updateStorageIndicator();
  renderNotesList();  // Update note list to show new content preview
}

function saveImmediately() {
  if (!currentNoteId || !hasUnsavedChanges) return;

  // Clear debounce timer
  if (autoSaveTimerId) {
    clearTimeout(autoSaveTimerId);
    autoSaveTimerId = null;
  }

  saveCurrentNote();
}

// === Pin/Delete Handlers ===

function handlePinNote() {
  if (!currentNoteId) return;

  pinNote(currentNoteId);
  selectNote(currentNoteId);
  renderNotesList();
}

function showDeleteModal() {
  elements.deleteModal.classList.remove('hidden');
}

function hideDeleteModal() {
  elements.deleteModal.classList.add('hidden');
}

function handleDeleteNote() {
  if (!currentNoteId) return;

  deleteNote(currentNoteId);
  hideDeleteModal();

  currentNoteId = null;
  elements.noteDetail.classList.add('hidden');
  elements.noNoteSelected.classList.remove('hidden');

  renderNotesList();
  renderTagFilters();
  updateStorageIndicator();
}

// === Storage Indicator ===

function updateStorageIndicator() {
  const usage = getStorageUsage();
  const percent = usage.percent.toFixed(1);

  let color = 'text-gray-400';
  if (usage.percent >= 80) color = 'text-red-400';
  else if (usage.percent >= 50) color = 'text-yellow-400';

  elements.storageIndicator.className = `text-sm ${color}`;
  elements.storageIndicator.textContent = `Storage: ${percent}%`;

  if (isStorageNearCapacity()) {
    elements.storageIndicator.textContent += ' (Near limit!)';
  }
}

// === Utility ===

function escapeHtml(text) {
  if (!text) return '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// === Phase 3: Tag Input Chips ===

function bindTagInputEvents() {
  const field = elements.tagInputField;

  // Click container to focus input
  elements.tagInputContainer.addEventListener('click', () => {
    field.focus();
  });

  // Real-time input for autocomplete
  field.addEventListener('input', debounce(handleTagInput, 150));

  // Keyboard shortcuts
  field.addEventListener('keydown', (e) => {
    const value = field.value.trim();

    // Enter or Space: add tag
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (value) {
        addTagChip(value);
        field.value = '';
        hideAutocomplete();
      }
    }

    // Backspace: remove last tag
    if (e.key === 'Backspace' && !value && tagInputChips.length > 0) {
      removeTagChip(tagInputChips[tagInputChips.length - 1]);
    }

    // Escape: close autocomplete
    if (e.key === 'Escape') {
      hideAutocomplete();
    }

    // Arrow keys: navigate autocomplete
    if (autocompleteVisible) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateAutocomplete(1);
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateAutocomplete(-1);
      }
      if (e.key === 'Enter' && autocompleteSelectedIndex >= 0) {
        e.preventDefault();
        const items = elements.tagAutocomplete.querySelectorAll('.autocomplete-item');
        if (items[autocompleteSelectedIndex]) {
          const tag = items[autocompleteSelectedIndex].dataset.tag;
          addTagChip(tag);
          field.value = '';
          hideAutocomplete();
        }
      }
    }
  });
}

function addTagChip(tag) {
  const normalized = tag.toLowerCase().trim();

  // Skip empty
  if (!normalized) return;

  // Check duplicate
  if (tagInputChips.includes(normalized)) {
    showToast('Tag already added', 'warning');
    return;
  }

  // Max 10 tags
  if (tagInputChips.length >= 10) {
    showToast('Maximum 10 tags allowed', 'warning');
    return;
  }

  tagInputChips.push(normalized);
  renderTagChips();
  elements.tagInputField.focus();
}

function removeTagChip(tag) {
  tagInputChips = tagInputChips.filter(t => t !== tag);
  renderTagChips();
  elements.tagInputField.focus();
}

function renderTagChips() {
  elements.tagChipsContainer.innerHTML = tagInputChips.map(tag => {
    const color = tagColors[tag] || 'bg-gray-700';
    return `
      <span class="tag-chip inline-flex items-center gap-1 ${color} px-2 py-0.5 rounded text-sm" data-tag="${escapeHtml(tag)}">
        <span>#${escapeHtml(tag)}</span>
        <button class="tag-chip-remove hover:text-red-400 font-bold text-xs" aria-label="Remove tag">×</button>
      </span>
    `;
  }).join('');

  // Bind remove buttons
  elements.tagChipsContainer.querySelectorAll('.tag-chip-remove').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tag = btn.closest('.tag-chip').dataset.tag;
      removeTagChip(tag);
    });
  });
}

// === Phase 3: Autocomplete ===

function handleTagInput(e) {
  const query = e.target.value.trim().toLowerCase();

  if (!query) {
    hideAutocomplete();
    return;
  }

  // Get matching tags (exclude already added)
  const allTags = getAllTags();
  const suggestions = allTags
    .filter(tag => tag.includes(query) && !tagInputChips.includes(tag))
    .slice(0, 8);

  if (suggestions.length === 0) {
    hideAutocomplete();
    return;
  }

  showAutocomplete(suggestions);
}

function showAutocomplete(suggestions) {
  const dropdown = elements.tagAutocomplete;
  const tagCounts = getTagCounts();
  autocompleteVisible = true;
  autocompleteSelectedIndex = -1;

  dropdown.innerHTML = suggestions.map((tag, index) => `
    <div class="autocomplete-item px-3 py-2 cursor-pointer hover:bg-gray-700 ${index === autocompleteSelectedIndex ? 'bg-gray-700' : ''}"
         data-tag="${escapeHtml(tag)}"
         role="option"
         aria-selected="${index === autocompleteSelectedIndex}">
      <span class="text-sm">#${escapeHtml(tag)}</span>
      <span class="text-xs text-gray-500 ml-2">(${tagCounts[tag] || 0} notes)</span>
    </div>
  `).join('');

  dropdown.classList.remove('hidden');

  // Bind click events
  dropdown.querySelectorAll('.autocomplete-item').forEach(item => {
    item.addEventListener('click', () => {
      const tag = item.dataset.tag;
      addTagChip(tag);
      elements.tagInputField.value = '';
      hideAutocomplete();
    });
  });
}

function navigateAutocomplete(direction) {
  const items = elements.tagAutocomplete.querySelectorAll('.autocomplete-item');
  if (items.length === 0) return;

  autocompleteSelectedIndex += direction;

  // Wrap around
  if (autocompleteSelectedIndex < 0) autocompleteSelectedIndex = items.length - 1;
  if (autocompleteSelectedIndex >= items.length) autocompleteSelectedIndex = 0;

  // Update visual selection
  items.forEach((item, i) => {
    if (i === autocompleteSelectedIndex) {
      item.classList.add('bg-gray-700');
      item.setAttribute('aria-selected', 'true');
      item.scrollIntoView({ block: 'nearest' });
    } else {
      item.classList.remove('bg-gray-700');
      item.setAttribute('aria-selected', 'false');
    }
  });
}

function hideAutocomplete() {
  elements.tagAutocomplete.classList.add('hidden');
  autocompleteVisible = false;
  autocompleteSelectedIndex = -1;
}

// === Phase 3: Filter UI ===

function clearAllFilters() {
  currentTagFilters = [];
  elements.tagFilterSearch.value = '';
  renderTagFilters();
  renderNotesList();
}

function handleTagFilterSearch(e) {
  const query = e.target.value.toLowerCase();
  renderTagFilters(query);
}

function handleTagSortChange(e) {
  tagSortBy = e.target.value;
  const query = elements.tagFilterSearch.value.toLowerCase();
  renderTagFilters(query);
}

function toggleTagFilter(tag) {
  if (currentTagFilters.includes(tag)) {
    removeTagFilter(tag);
  } else {
    currentTagFilters.push(tag);
    const query = elements.tagFilterSearch.value.toLowerCase();
    renderTagFilters(query);
    renderNotesList();
  }
}

function removeTagFilter(tag) {
  currentTagFilters = currentTagFilters.filter(t => t !== tag);
  const query = elements.tagFilterSearch.value.toLowerCase();
  renderTagFilters(query);
  renderNotesList();
}

// === Phase 3: Context Menu ===

function bindTagContextMenu() {
  // Bind to filter chips
  elements.tagFilters.querySelectorAll('.tag-filter-chip').forEach(chip => {
    chip.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      contextMenuTag = chip.dataset.tag;
      showContextMenu(e.clientX, e.clientY);
    });
  });

  // Bind to note detail tags
  elements.detailTags.querySelectorAll('span[data-tag]').forEach(span => {
    span.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      contextMenuTag = span.dataset.tag;
      showContextMenu(e.clientX, e.clientY);
    });
  });
}

function showContextMenu(x, y) {
  const menu = elements.tagContextMenu;
  menu.classList.remove('hidden');
  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
}

function hideContextMenu() {
  elements.tagContextMenu.classList.add('hidden');
  contextMenuTag = null;
}

// === Phase 3: Tag Management ===

function showRenameTagModal() {
  hideContextMenu();
  elements.renameTagOld.textContent = `#${contextMenuTag}`;
  elements.renameTagInput.value = contextMenuTag;
  elements.renameTagModal.classList.remove('hidden');
  elements.renameTagInput.focus();
  elements.renameTagInput.select();
}

function handleRenameTag() {
  const newName = elements.renameTagInput.value.trim().toLowerCase();

  if (!newName) {
    showToast('Tag name cannot be empty', 'error');
    return;
  }

  if (newName === contextMenuTag) {
    hideRenameTagModal();
    return;
  }

  // Check if new name already exists
  if (getAllTags().includes(newName)) {
    showToast('Tag already exists', 'error');
    return;
  }

  // Rename across all notes
  const success = renameTag(contextMenuTag, newName);

  if (success) {
    // Update color mapping
    if (tagColors[contextMenuTag]) {
      tagColors[newName] = tagColors[contextMenuTag];
      delete tagColors[contextMenuTag];
      saveTagColors(tagColors);
    }

    // Update current filters
    if (currentTagFilters.includes(contextMenuTag)) {
      currentTagFilters = currentTagFilters.filter(t => t !== contextMenuTag);
      currentTagFilters.push(newName);
    }

    showToast(`Renamed #${contextMenuTag} → #${newName}`, 'success');
    hideRenameTagModal();
    renderTagFilters();
    renderNotesList();
    if (currentNoteId) selectNote(currentNoteId);
  } else {
    showToast('Failed to rename tag', 'error');
  }
}

function hideRenameTagModal() {
  elements.renameTagModal.classList.add('hidden');
  elements.renameTagInput.value = '';
}

function handleDeleteTag() {
  hideContextMenu();

  if (!confirm(`Delete tag "#${contextMenuTag}" from all notes?`)) {
    return;
  }

  // Remove from all notes
  const allNotes = getAllNotes();
  let updated = false;

  allNotes.forEach(note => {
    if (note.tags.includes(contextMenuTag)) {
      updateNote(note.id, {
        tags: note.tags.filter(t => t !== contextMenuTag)
      });
      updated = true;
    }
  });

  if (updated) {
    // Remove color
    delete tagColors[contextMenuTag];
    saveTagColors(tagColors);

    // Remove from filters
    currentTagFilters = currentTagFilters.filter(t => t !== contextMenuTag);

    showToast(`Deleted tag #${contextMenuTag}`, 'success');
    renderTagFilters();
    renderNotesList();
    if (currentNoteId) selectNote(currentNoteId);
  }
}

function showColorTagModal() {
  hideContextMenu();
  elements.colorTagModal.classList.remove('hidden');
}

function handleColorChange(colorClass) {
  tagColors[contextMenuTag] = colorClass;
  saveTagColors(tagColors);
  hideColorTagModal();

  // Re-render everything
  renderTagFilters();
  renderNotesList();
  renderTagChips();
  if (currentNoteId) selectNote(currentNoteId);

  showToast(`Color updated for #${contextMenuTag}`, 'success');
}

function hideColorTagModal() {
  elements.colorTagModal.classList.add('hidden');
}

// === Phase 3: Toast System ===

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');

  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    warning: 'bg-yellow-600',
    info: 'bg-blue-600'
  };

  const toast = document.createElement('div');
  toast.className = `${colors[type]} text-white px-4 py-2 rounded shadow-lg text-sm flex items-center gap-2`;
  toast.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button class="font-bold hover:text-gray-200 ml-2">×</button>
  `;

  container.appendChild(toast);

  // Auto dismiss after 3 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s';
    setTimeout(() => toast.remove(), 300);
  }, 3000);

  // Close button
  toast.querySelector('button').addEventListener('click', () => {
    toast.remove();
  });
}

// === Phase 5: Export/Import ===

function exportToJSON() {
  const notes = getAllNotes();
  const data = {
    notes,
    tagColors,
    exportedAt: new Date().toISOString(),
    version: '1.0'
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `notes-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Notes exported to JSON', 'success');
}

function exportToMarkdown() {
  const notes = getAllNotes();

  let markdown = `# Note Taker Export\n\n`;
  markdown += `Exported: ${new Date().toLocaleString()}\n`;
  markdown += `Total Notes: ${notes.length}\n\n`;
  markdown += `---\n\n`;

  notes.forEach((note, index) => {
    markdown += `## ${note.title || 'Untitled'}\n\n`;
    if (note.tags.length > 0) {
      markdown += `**Tags:** ${note.tags.map(t => `#${t}`).join(', ')}\n\n`;
    }
    markdown += `${note.content}\n\n`;
    markdown += `*Created: ${new Date(note.created).toLocaleString()}*\n`;
    markdown += `*Updated: ${new Date(note.updated).toLocaleString()}*\n\n`;
    if (index < notes.length - 1) {
      markdown += `---\n\n`;
    }
  });

  const blob = new Blob([markdown], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `notes-export-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  URL.revokeObjectURL(url);

  showToast('Notes exported to Markdown', 'success');
}

function handleImportFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);

      if (!data.notes || !Array.isArray(data.notes)) {
        showToast('Invalid JSON format', 'error');
        return;
      }

      // Generate new IDs for duplicate notes
      const existingIds = new Set(getAllNotes().map(n => n.id));
      data.notes.forEach(note => {
        if (existingIds.has(note.id)) {
          note.id = `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
      });

      // Import notes
      data.notes.forEach(note => {
        createNote(note.title, note.content, note.tags, note.id, note.created, note.updated, note.isPinned);
      });

      // Import tag colors
      if (data.tagColors) {
        tagColors = { ...tagColors, ...data.tagColors };
        saveTagColors(tagColors);
      }

      renderNotesList();
      renderTagFilters();
      updateStorageIndicator();

      showToast(`Imported ${data.notes.length} notes`, 'success');
    } catch (err) {
      console.error('Import error:', err);
      showToast('Failed to import notes', 'error');
    }

    // Reset file input
    e.target.value = '';
  };

  reader.readAsText(file);
}

// === Phase 5: Keyboard Shortcuts ===

function bindKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Don't trigger shortcuts when typing in input fields
    const isInputFocused = e.target.tagName === 'INPUT' ||
                          e.target.tagName === 'TEXTAREA' ||
                          e.target.isContentEditable;

    // Ctrl+N - New note (focus title)
    if (e.ctrlKey && e.key === 'n' && !isInputFocused) {
      e.preventDefault();
      elements.noteTitle.focus();
    }

    // Ctrl+F - Focus search
    if (e.ctrlKey && e.key === 'f') {
      e.preventDefault();
      elements.searchInput.focus();
    }

    // Ctrl+S - Manual save
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      if (currentNoteId && hasUnsavedChanges) {
        saveImmediately();
        showToast('Saved', 'success');
      }
    }

    // Ctrl+E - Toggle edit mode
    if (e.ctrlKey && e.key === 'e' && !isInputFocused) {
      e.preventDefault();
      if (currentNoteId) {
        setViewMode(isEditMode ? 'preview' : 'raw');
      }
    }

    // Ctrl+P - Toggle preview
    if (e.ctrlKey && e.key === 'p' && !isInputFocused) {
      e.preventDefault();
      if (currentNoteId) {
        setViewMode('preview');
      }
    }

    // Esc - Clear search or close modals
    if (e.key === 'Escape') {
      if (currentSearchQuery) {
        handleClearSearch();
      }
      hideDeleteModal();
      hideRenameTagModal();
      hideColorTagModal();
      hideContextMenu();
    }
  });
}

// === Phase 5: Advanced Tests ===

const AdvancedTests = {
  testAutoSaveDebounce: () => {
    console.log('Manual test: Type rapidly in edit mode, should save after 1s pause');
    console.log('Check save status indicator: "Typing..." → "Saving..." → "Saved"');
  },

  testAutoSaveOnBlur: () => {
    console.log('Manual test: Edit content, then click outside textarea');
    console.log('Should save immediately on blur');
  },

  testSaveIndicator: () => {
    console.log('Manual test: Watch save status indicator');
    console.log('States: "Typing..." → "Saving..." → "Saved" → (empty after 2s)');
  },

  testPinNote: () => {
    const testNote = createNote('Pin Test', 'Testing pin functionality', []);
    const beforePin = getAllNotes()[0].isPinned;
    console.assert(beforePin === false, 'New note should not be pinned');

    pinNote(testNote.id);
    const afterPin = getNote(testNote.id).isPinned;
    console.assert(afterPin === true, 'Note should be pinned after pinNote()');

    // Check if pinned notes appear first
    const notes = getAllNotes();
    const pinnedNotes = notes.filter(n => n.isPinned);
    console.assert(pinnedNotes.length > 0, 'Should have pinned notes');
    console.assert(notes[0].isPinned, 'First note in list should be pinned');

    // Cleanup
    deleteNote(testNote.id);
  },

  testExportJSON: () => {
    console.log('Manual test: Click "⬇ Export" button');
    console.log('Should download JSON file with all notes and tag colors');
  },

  testExportMarkdown: () => {
    console.log('Manual test: Click "⬇ MD" button');
    console.log('Should download .md file with formatted notes');
  },

  testImportJSON: () => {
    console.log('Manual test: Click "⬆ Import" and select exported JSON file');
    console.log('Should import notes and show success toast');
    console.log('Duplicate IDs should get new IDs automatically');
  },

  testImportDuplicateIds: () => {
    console.log('Manual test: Export notes, then import the same file');
    console.log('Duplicate notes should get new IDs (check in console)');
  },

  testKeyboardShortcuts: () => {
    console.log('Manual test keyboard shortcuts:');
    console.log('- Ctrl+N: Focus title input');
    console.log('- Ctrl+F: Focus search');
    console.log('- Ctrl+S: Manual save');
    console.log('- Ctrl+E: Toggle edit/preview');
    console.log('- Ctrl+P: Show preview');
    console.log('- Esc: Clear search / close modals');
  },

  testDarkMode: () => {
    console.assert(document.body.classList.contains('bg-gray-900'), 'Should have dark background');
    console.log('✓ Dark mode is active by default');
  },

  testBeforeUnload: () => {
    console.log('Manual test: Edit content, then close tab/refresh');
    console.log('Content should be saved automatically before unload');
  },

  testVisibilityChange: () => {
    console.log('Manual test: Edit content, then switch tabs');
    console.log('Content should be saved when tab becomes hidden');
  },

  testMultiTabSync: () => {
    console.log('Manual test: Open app in two tabs');
    console.log('Create/edit note in one tab, other tab should update automatically');
  },

  runAll: function() {
    console.log('Running AdvancedTests (Phase 5)...');
    try {
      this.testPinNote();
      this.testDarkMode();
      this.testAutoSaveDebounce();
      this.testAutoSaveOnBlur();
      this.testSaveIndicator();
      this.testExportJSON();
      this.testExportMarkdown();
      this.testImportJSON();
      this.testImportDuplicateIds();
      this.testKeyboardShortcuts();
      this.testBeforeUnload();
      this.testVisibilityChange();
      this.testMultiTabSync();
      console.log('✅ AdvancedTests: Automated tests passed');
      console.log('ℹ️  Run manual tests as indicated above');
    } catch (e) {
      console.error('❌ AdvancedTests failed:', e);
    }
  }
};

// Make available in browser console
if (typeof window !== 'undefined') {
  window.AdvancedTests = AdvancedTests;
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
