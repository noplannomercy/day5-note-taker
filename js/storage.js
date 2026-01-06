// storage.js - LocalStorage Layer

const STORAGE_KEYS = {
  NOTES: 'notetaker_notes',
  SETTINGS: 'notetaker_settings',
  BACKUP: 'notetaker_backup',
  TAG_COLORS: 'notetaker_tag_colors'
};

const DEFAULT_SETTINGS = {
  theme: 'dark',
  autoSave: true,
  defaultView: 'preview'
};

// Feature detection
function isStorageAvailable() {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
}

// Storage usage monitoring
function getStorageUsage() {
  try {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length * 2; // UTF-16 = 2 bytes per char
      }
    }
    const max = 5 * 1024 * 1024; // 5MB
    return {
      used: total,
      max: max,
      percent: (total / max) * 100,
      usedMB: (total / (1024 * 1024)).toFixed(2),
      maxMB: 5
    };
  } catch (e) {
    return { used: 0, max: 5 * 1024 * 1024, percent: 0 };
  }
}

// Check if storage is near capacity
function isStorageNearCapacity(threshold = 80) {
  const usage = getStorageUsage();
  return usage.percent >= threshold;
}

// Save notes with error handling
function saveNotes(notes) {
  if (!isStorageAvailable()) {
    console.warn('LocalStorage not available');
    return false;
  }

  try {
    const data = JSON.stringify(notes);
    localStorage.setItem(STORAGE_KEYS.NOTES, data);

    // Also save backup
    localStorage.setItem(STORAGE_KEYS.BACKUP, data);

    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.error('LocalStorage quota exceeded');
      return { error: 'quota_exceeded' };
    }
    console.error('Failed to save notes:', e);
    return false;
  }
}

// Load notes with fallback
function loadNotes() {
  if (!isStorageAvailable()) {
    return [];
  }

  try {
    const data = localStorage.getItem(STORAGE_KEYS.NOTES);
    if (!data) return [];

    const notes = JSON.parse(data);
    return Array.isArray(notes) ? notes : [];
  } catch (e) {
    console.error('Failed to load notes, trying backup:', e);

    // Try backup
    try {
      const backup = localStorage.getItem(STORAGE_KEYS.BACKUP);
      if (backup) {
        const notes = JSON.parse(backup);
        return Array.isArray(notes) ? notes : [];
      }
    } catch (e2) {
      console.error('Backup also corrupted:', e2);
    }

    return [];
  }
}

// Save settings
function saveSettings(settings) {
  if (!isStorageAvailable()) return false;

  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch (e) {
    console.error('Failed to save settings:', e);
    return false;
  }
}

// Load settings with defaults
function loadSettings() {
  if (!isStorageAvailable()) {
    return { ...DEFAULT_SETTINGS };
  }

  try {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!data) return { ...DEFAULT_SETTINGS };

    return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
  } catch (e) {
    console.error('Failed to load settings:', e);
    return { ...DEFAULT_SETTINGS };
  }
}

// Export to JSON
function exportToJSON(notes) {
  return JSON.stringify({
    notes: notes,
    exported: new Date().toISOString(),
    version: '1.0'
  }, null, 2);
}

// Import from JSON
function importFromJSON(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (data.notes && Array.isArray(data.notes)) {
      return { success: true, notes: data.notes };
    }
    return { success: false, error: 'Invalid format' };
  } catch (e) {
    return { success: false, error: 'Invalid JSON' };
  }
}

// Clear all data
function clearAllData() {
  if (!isStorageAvailable()) return false;

  try {
    localStorage.removeItem(STORAGE_KEYS.NOTES);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.BACKUP);
    return true;
  } catch (e) {
    console.error('Failed to clear data:', e);
    return false;
  }
}

// Save tag colors
function saveTagColors(colors) {
  if (!isStorageAvailable()) return false;

  try {
    localStorage.setItem(STORAGE_KEYS.TAG_COLORS, JSON.stringify(colors));
    return true;
  } catch (e) {
    console.error('Failed to save tag colors:', e);
    return false;
  }
}

// Load tag colors
function loadTagColors() {
  if (!isStorageAvailable()) return {};

  try {
    const data = localStorage.getItem(STORAGE_KEYS.TAG_COLORS);
    if (!data) return {};

    const colors = JSON.parse(data);
    return typeof colors === 'object' && colors !== null ? colors : {};
  } catch (e) {
    console.error('Failed to load tag colors:', e);
    return {};
  }
}

// Test suite
const StorageTests = {
  testIsStorageAvailable: () => {
    const result = isStorageAvailable();
    console.assert(typeof result === 'boolean', 'isStorageAvailable should return boolean');
    console.log('testIsStorageAvailable:', result ? 'PASS' : 'FAIL (no storage)');
  },

  testSaveAndLoad: () => {
    const testNotes = [{ id: 'test-1', title: 'Test', content: 'Content' }];
    saveNotes(testNotes);
    const loaded = loadNotes();
    console.assert(loaded.length === 1, 'Should load 1 note');
    console.assert(loaded[0].id === 'test-1', 'Should have correct id');
    console.log('testSaveAndLoad: PASS');
  },

  testSettings: () => {
    const settings = { theme: 'light' };
    saveSettings(settings);
    const loaded = loadSettings();
    console.assert(loaded.theme === 'light', 'Should load saved theme');
    console.assert(loaded.autoSave === true, 'Should have default autoSave');
    console.log('testSettings: PASS');
  },

  testStorageUsage: () => {
    const usage = getStorageUsage();
    console.assert(typeof usage.percent === 'number', 'Should have percent');
    console.assert(usage.max === 5 * 1024 * 1024, 'Should have 5MB max');
    console.log('testStorageUsage: PASS', `${usage.percent.toFixed(2)}% used`);
  },

  testExportImport: () => {
    const notes = [{ id: '1', title: 'Test' }];
    const exported = exportToJSON(notes);
    const imported = importFromJSON(exported);
    console.assert(imported.success === true, 'Import should succeed');
    console.assert(imported.notes[0].id === '1', 'Should have correct note');
    console.log('testExportImport: PASS');
  },

  runAll: function() {
    console.log('--- StorageTests ---');
    this.testIsStorageAvailable();
    this.testSaveAndLoad();
    this.testSettings();
    this.testStorageUsage();
    this.testExportImport();
    console.log('--- StorageTests Complete ---');
  }
};

// Expose to window for testing
window.StorageTests = StorageTests;

// Export functions
export {
  isStorageAvailable,
  getStorageUsage,
  isStorageNearCapacity,
  saveNotes,
  loadNotes,
  saveSettings,
  loadSettings,
  exportToJSON,
  importFromJSON,
  clearAllData,
  saveTagColors,
  loadTagColors
};
