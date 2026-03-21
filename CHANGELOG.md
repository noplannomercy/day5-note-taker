# Changelog

All notable changes to Note Taker are documented here.

## [0.1.0.0] - 2026-03-21

### Fixed

- Empty state message now correctly distinguishes between "vault is empty" and
  "search returned no results" — when search is active and notes exist but none
  match, the card now shows a `search_off` icon and "No notes match your search"
  instead of the misleading "Create your first note" CTA. Click handler is also
  disabled in this state. (ISSUE-001)

### Added

- Touch target compliance: `#btn-filter` and `#btn-sort-toggle` increased from
  40×40px to 44×44px per WCAG 2.5.5 (`min-w-[44px] min-h-[44px]`). (FINDING-001)
- Search bar container gets `min-w-0` to prevent placeholder text truncation at
  375px mobile viewport. (FINDING-005)
- Design audit report (`.gstack/design-reports/`) — score 88→94/100, AI Slop A
- QA report (`.gstack/qa-reports/`) — health score 88→96/100
