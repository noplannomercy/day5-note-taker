# Design System - Note Taker

> Design context extracted from Stitch-generated prototype

## Overview

Modern, minimal dark-mode productivity app inspired by Apple Notes and Notion. Features a clean interface with mint/cyan accent colors and smooth interactions.

---

## Color Palette

### Primary Colors

```css
--primary: #3dd6d1          /* Mint/Cyan - Primary accent */
--background-light: #f6f8f8 /* Light mode background */
--background-dark: #1a1a1a  /* Dark mode background */
--card-dark: #2a2a2a        /* Card/surface background */
--border-dark: #333333      /* Border color */
```

### Semantic Colors

| Color          | Value           | Usage                           |
| -------------- | --------------- | ------------------------------- |
| Blue           | `#3b82f6`       | #work tag, info states          |
| Red            | `#ef4444`       | #urgent tag, error states       |
| Purple         | `#a855f7`       | #ideas tag, creative content    |
| Slate          | `#64748b`       | #personal tag, neutral states   |
| Success        | `#10b981`       | Success messages, confirmations |

### Tag Colors (with opacity)

```css
.tag-blue    { bg: rgb(59 130 246 / 0.1), text: #60a5fa, border: rgb(59 130 246 / 0.2) }
.tag-red     { bg: rgb(239 68 68 / 0.1), text: #f87171, border: rgb(239 68 68 / 0.2) }
.tag-purple  { bg: rgb(168 85 247 / 0.1), text: #c084fc, border: rgb(168 85 247 / 0.2) }
.tag-slate   { bg: rgb(100 116 139 / 0.1), text: #94a3b8, border: rgb(100 116 139 / 0.2) }
```

### Text Colors

| Element        | Light Mode | Dark Mode   |
| -------------- | ---------- | ----------- |
| Primary text   | `#0f172a`  | `#ffffff`   |
| Secondary text | `#475569`  | `#94a3b8`   |
| Tertiary text  | `#64748b`  | `#64748b`   |
| Placeholder    | `#94a3b8`  | `#64748b`   |

---

## Typography

### Font Family

**Primary:** `Inter` (sans-serif)
- Weights: 400 (Regular), 500 (Medium), 600 (Semi-bold), 700 (Bold)
- CDN: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700`

### Type Scale

| Element                | Size   | Weight | Line Height | Usage                  |
| ---------------------- | ------ | ------ | ----------- | ---------------------- |
| App Title              | 20px   | 700    | 1.2         | Header logo            |
| Note Title             | 18px   | 700    | 1.3         | Card titles            |
| Body Text              | 14px   | 400    | 1.5         | Note preview content   |
| Button Text            | 14px   | 600    | 1           | Primary buttons        |
| Tag Text               | 10px   | 700    | 1           | Tag chips (uppercase)  |
| Timestamp              | 12px   | 400    | 1.2         | Relative dates         |
| Search Placeholder     | 14px   | 400    | 1.2         | Input fields           |

### Text Utilities

```css
/* Truncation */
.line-clamp-4 {
  overflow: hidden;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 4;
}

/* Tracking */
.tracking-tight { letter-spacing: -0.025em; }
.tracking-wider { letter-spacing: 0.05em; }
```

---

## Layout System

### Container

```css
max-width: 1440px;
margin: 0 auto;
padding: 1.5rem; /* Mobile */
padding: 3rem;   /* Desktop (lg:) */
```

### Grid System

**Note Cards Grid:**
```css
display: grid;
grid-template-columns: repeat(1, 1fr);  /* Mobile */
grid-template-columns: repeat(2, 1fr);  /* sm: */
grid-template-columns: repeat(3, 1fr);  /* lg: */
grid-template-columns: repeat(4, 1fr);  /* xl: */
gap: 1.5rem;
```

### Header Layout

```css
position: sticky;
top: 0;
z-index: 50;
background: rgba(26, 26, 26, 0.8);
backdrop-filter: blur(12px);
border-bottom: 1px solid #333333;
padding: 1rem 1.5rem; /* Mobile */
padding: 1rem 3rem;   /* Desktop (lg:) */
```

### Spacing Scale

| Token    | Value  | Usage                          |
| -------- | ------ | ------------------------------ |
| `gap-1`  | 4px    | Icon spacing                   |
| `gap-2`  | 8px    | Button group, tag pills        |
| `gap-3`  | 12px   | Logo + text, filter buttons    |
| `gap-4`  | 16px   | Header sections                |
| `gap-6`  | 24px   | Note card grid                 |
| `mb-3`   | 12px   | Title bottom margin            |
| `mb-4`   | 16px   | Content bottom margin          |
| `mb-8`   | 32px   | Section bottom margin          |
| `p-5`    | 20px   | Card padding                   |

---

## Components

### 1. Header (Sticky Navigation)

**Structure:**
```
├── Logo Section (left)
│   ├── Icon (primary bg, rounded-lg)
│   └── App Title (hidden on mobile)
├── Search Bar (center, flex-1)
│   ├── Search Icon (absolute left)
│   └── Input Field
└── Actions (right)
    ├── Filter Button
    ├── Sort Button
    ├── Divider
    └── User Profile
```

**Specs:**
- Height: Auto (py-4 = 16px vertical padding)
- Background: `rgba(26, 26, 26, 0.8)` + blur(12px)
- Border bottom: 1px solid #333333
- Logo icon: 24px, primary bg (#3dd6d1), p-1.5, rounded-lg
- Search bar: max-width 48rem, focus ring primary/50

### 2. Tag Filter Bar

**Structure:**
- Horizontal scroll container (overflow-x-auto)
- Active state: `bg-primary`, `text-background-dark`
- Inactive state: `bg-{color}-500/10`, `text-{color}-400`, `border-{color}-500/20`

**Specs:**
- Height: 36px (h-9)
- Border radius: 12px (rounded-xl)
- Padding: 16px horizontal (px-4)
- Gap: 12px (gap-3)
- Font: 14px, weight 600 (active) / 500 (inactive)

### 3. Note Card

**Structure:**
```
├── Content Area
│   ├── Header Row (title + more icon)
│   └── Preview Text (line-clamp-4)
└── Footer Area
    ├── Tags (chips)
    └── Metadata Row (timestamp + expand icon)
```

**Specs:**
- Background: #2a2a2a (card-dark)
- Border: 1px solid #333333 (border-dark)
- Border radius: 12px (rounded-xl)
- Padding: 20px (p-5)
- Hover: border-color primary/50, shadow-lg, shadow-primary/5
- Min height: 220px (for empty card)

**Tag Chip:**
- Padding: 2px 8px (px-2 py-0.5)
- Font: 10px, weight 700, uppercase, tracking-wider
- Border radius: 4px (rounded)
- Border: 1px solid

**Timestamp:**
- Font: 12px, color: #64748b
- Icon: Material Symbols "schedule", 12px
- Expand icon: 18px, opacity-0 (opacity-100 on card hover)

### 4. Floating Action Button (FAB)

**Specs:**
- Position: fixed, bottom-8 right-8 (lg: bottom-12 right-12)
- Size: 56x56px (w-14 h-14)
- Background: #3dd6d1 (primary)
- Text color: #1a1a1a (background-dark)
- Border radius: 9999px (rounded-full)
- Shadow: xl, shadow-primary/20
- Icon: Material Symbols "add", 32px, weight 700
- Hover: scale(1.1)
- Active: scale(0.95)
- Transition: all

### 5. Search Input

**Specs:**
- Background: #2a2a2a (dark:bg-card-dark)
- Border: none
- Focus ring: 2px, primary/50
- Border radius: 12px (rounded-xl)
- Padding: 10px 16px 10px 44px (py-2.5 pr-4 pl-11)
- Icon: absolute left-4, slate-400 (primary on focus)
- Placeholder: 14px, slate-400

### 6. Icon Button

**Specs:**
- Padding: 8px (p-2)
- Border radius: 8px (rounded-lg)
- Hover background: #333333 (dark:hover:bg-border-dark)
- Icon size: 24px
- Icon color: slate-600 (dark: slate-300)
- Transition: colors

### 7. Empty State Card

**Specs:**
- Border: 2px dashed #333333 (border-dark)
- Border radius: 12px (rounded-xl)
- Padding: 20px (p-5)
- Min height: 220px
- Hover: text primary, border primary/50
- Icon: "add_circle", 48px (text-3xl)
- Text: 14px, font-medium

---

## Interactions & Animations

### Hover States

| Element         | Property                      | Transition |
| --------------- | ----------------------------- | ---------- |
| Note Card       | border-color, box-shadow      | all        |
| Tag Button      | background-color              | colors     |
| Icon Button     | background-color              | colors     |
| Search Input    | ring (focus)                  | all        |
| FAB             | transform: scale(1.1)         | all        |
| Expand Icon     | opacity: 0 → 1                | opacity    |

### Active States

- **Tag Filter (Active):** bg-primary, text-background-dark
- **Tag Filter (Hover):** bg-{color}-500/20
- **FAB (Active):** scale(0.95)

### Focus States

- **Search Input:** focus:ring-2 focus:ring-primary/50
- **All Inputs:** outline-none (custom focus ring)

### Transitions

```css
transition-colors  /* 150ms ease-in-out */
transition-all     /* 150ms ease-in-out */
transition-opacity /* 150ms ease-in-out */
```

---

## Icons

### Icon System

**Library:** Material Symbols Outlined
- CDN: `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1`

**Configuration:**
```css
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

### Icon Usage

| Icon             | Size | Usage                        |
| ---------------- | ---- | ---------------------------- |
| `description`    | 24px | App logo                     |
| `search`         | 24px | Search input                 |
| `filter_list`    | 24px | Filter button                |
| `sort_by_alpha`  | 24px | Sort button                  |
| `account_circle` | 32px | User profile                 |
| `more_vert`      | 20px | Note card menu               |
| `schedule`       | 12px | Timestamp icon               |
| `open_in_full`   | 18px | Expand note icon             |
| `add_circle`     | 48px | Empty state                  |
| `add`            | 32px | FAB icon                     |

---

## Responsive Design

### Breakpoints

| Breakpoint | Min Width | Usage                          |
| ---------- | --------- | ------------------------------ |
| `sm`       | 640px     | 2-column grid, show app title  |
| `md`       | 768px     | Show user name                 |
| `lg`       | 1024px    | 3-column grid, larger padding  |
| `xl`       | 1280px    | 4-column grid                  |

### Mobile Optimizations

- **Header:** Logo title hidden (sm:block)
- **User Name:** Hidden (md:block)
- **Tag Filter:** Horizontal scroll (overflow-x-auto)
- **Grid:** 1 column → 2 → 3 → 4
- **Padding:** 1.5rem → 3rem (lg:)
- **FAB Position:** bottom-8 right-8 → bottom-12 right-12 (lg:)

---

## Design Tokens (Tailwind Config)

```javascript
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#3dd6d1",
        "background-light": "#f6f8f8",
        "background-dark": "#1a1a1a",
        "card-dark": "#2a2a2a",
        "border-dark": "#333333",
      },
      fontFamily: {
        "display": ["Inter", "sans-serif"]
      },
      borderRadius: {
        "DEFAULT": "0.25rem",
        "lg": "0.5rem",
        "xl": "0.75rem",
        "full": "9999px"
      },
    },
  },
}
```

---

## Best Practices

### 1. Dark Mode Priority
- Default to dark mode (`class="dark"` on `<html>`)
- Use `dark:` prefix for all dark mode styles
- Test contrast ratios (WCAG AA minimum)

### 2. Consistency
- Use design tokens (colors, spacing, border-radius)
- Material Symbols for all icons
- Inter font for all text

### 3. Performance
- Backdrop blur for glass morphism effect
- CSS transitions (hardware accelerated)
- Lazy load images if needed

### 4. Accessibility
- Semantic HTML (`<header>`, `<main>`, `<button>`)
- Focus states with visible ring
- ARIA labels for icon-only buttons
- Sufficient color contrast (4.5:1 text, 3:1 UI components)

### 5. Interactions
- Hover states on all interactive elements
- Active states with scale transforms
- Smooth transitions (150ms default)
- Cursor pointer on clickable elements

---

## Implementation Notes

### From Stitch to Production

1. **Replace static content** with dynamic data from `notes.js`
2. **Implement search functionality** using `search.js`
3. **Add click handlers** for note cards, tags, FAB
4. **Integrate LocalStorage** via `storage.js`
5. **Add Markdown rendering** with DOMPurify sanitization
6. **Maintain design system** - use exact colors, spacing, animations

### CSS Framework

- **Primary:** Tailwind CSS (CDN for prototype)
- **Icons:** Material Symbols Outlined
- **Typography:** Google Fonts (Inter)

### Key Classes to Preserve

```css
/* Cards */
.group .group-hover:opacity-100 .group-hover:text-primary

/* Backdrop Blur */
.backdrop-blur-md

/* Focus Ring */
.focus:ring-2 .focus:ring-primary/50

/* Line Clamp */
.line-clamp-4

/* Transitions */
.transition-all .transition-colors .transition-opacity
```

---

## References

- **Figma/Stitch Project:** `projects/1999511897601334244`
- **Screen ID:** `95c8cbab8e29415f99859cd63e12e914`
- **Generated File:** `stitch-design.html`
- **Screenshot:** `screen_95c8cbab8e29415f99859cd63e12e914.png`

---

## Changelog

| Date       | Version | Changes                           |
| ---------- | ------- | --------------------------------- |
| 2026-01-28 | 1.0.0   | Initial design system from Stitch |
