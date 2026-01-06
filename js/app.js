// app.js - Main Application Logic

import { getStorageUsage, isStorageNearCapacity } from './storage.js';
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
  formatRelativeTime
} from './notes.js';
import { renderMarkdown } from './markdown.js';
import { searchNotes } from './search.js';

// State
let currentNoteId = null;
let isEditMode = false;
let currentSearchQuery = '';
let currentTagFilters = [];

// DOM Elements
const elements = {
  noteForm: document.getElementById('note-form'),
  noteTitle: document.getElementById('note-title'),
  noteContent: document.getElementById('note-content'),
  noteTags: document.getElementById('note-tags'),
  clearForm: document.getElementById('clear-form'),
  searchInput: document.getElementById('search-input'),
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
  confirmDelete: document.getElementById('confirm-delete')
};

// Initialize app
function init() {
  initNotes();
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

  // Search
  elements.searchInput.addEventListener('input', handleSearch);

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

  // Edit content changes
  elements.editContent.addEventListener('input', handleContentEdit);
}

// === Note Form Handlers ===

function handleCreateNote(e) {
  e.preventDefault();

  const title = elements.noteTitle.value.trim();
  const content = elements.noteContent.value;
  const tags = parseTags(elements.noteTags.value);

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
  elements.noteTags.value = '';
  elements.noteTitle.focus();
}

// === Search Handler ===

function handleSearch() {
  currentSearchQuery = elements.searchInput.value;
  renderNotesList();
}

// === Notes List ===

function renderNotesList() {
  let notes = getAllNotes();

  // Apply search and filters
  notes = searchNotes(notes, currentSearchQuery, currentTagFilters);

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
            ${note.tags.slice(0, 3).map(tag =>
              `<span class="text-xs bg-gray-700 px-1.5 py-0.5 rounded">#${escapeHtml(tag)}</span>`
            ).join('')}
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

function renderTagFilters() {
  const tagCounts = getTagCounts();
  const tags = Object.keys(tagCounts).sort();

  if (tags.length === 0) {
    elements.tagFilters.innerHTML = '';
    return;
  }

  elements.tagFilters.innerHTML = `
    <button class="tag-filter text-xs px-2 py-1 rounded ${currentTagFilters.length === 0 ? 'bg-blue-600' : 'bg-gray-700'}"
            data-tag="">All</button>
    ${tags.map(tag => `
      <button class="tag-filter text-xs px-2 py-1 rounded ${currentTagFilters.includes(tag) ? 'bg-blue-600' : 'bg-gray-700'}"
              data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)} (${tagCounts[tag]})</button>
    `).join('')}
  `;

  // Bind click events
  elements.tagFilters.querySelectorAll('.tag-filter').forEach(btn => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      if (!tag) {
        // "All" button
        currentTagFilters = [];
      } else if (currentTagFilters.includes(tag)) {
        currentTagFilters = currentTagFilters.filter(t => t !== tag);
      } else {
        currentTagFilters.push(tag);
      }
      renderTagFilters();
      renderNotesList();
    });
  });
}

// === Note Detail ===

function selectNote(id) {
  currentNoteId = id;
  const note = getNote(id);

  if (!note) {
    elements.noteDetail.classList.add('hidden');
    elements.noNoteSelected.classList.remove('hidden');
    return;
  }

  elements.noNoteSelected.classList.add('hidden');
  elements.noteDetail.classList.remove('hidden');

  // Update detail view
  elements.detailTitle.textContent = note.title;
  elements.detailTags.innerHTML = note.tags.map(tag =>
    `<span class="text-sm bg-gray-700 px-2 py-0.5 rounded">#${escapeHtml(tag)}</span>`
  ).join('');
  elements.editContent.value = note.content;
  elements.detailContentPreview.innerHTML = renderMarkdown(note.content);
  elements.detailUpdated.textContent = `Updated: ${formatRelativeTime(note.updated)}`;

  // Update pin button
  elements.btnPin.textContent = note.isPinned ? 'Unpin' : 'Pin';

  // Set view mode
  setViewMode(isEditMode ? 'raw' : 'preview');

  // Update list selection
  renderNotesList();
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

// === Content Editing ===

function handleContentEdit() {
  if (!currentNoteId) return;

  const content = elements.editContent.value;
  updateNote(currentNoteId, { content });

  // Update preview
  elements.detailContentPreview.innerHTML = renderMarkdown(content);
  elements.detailUpdated.textContent = `Updated: just now`;
  elements.saveStatus.textContent = 'Saved';

  setTimeout(() => {
    elements.saveStatus.textContent = '';
  }, 2000);

  updateStorageIndicator();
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

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
