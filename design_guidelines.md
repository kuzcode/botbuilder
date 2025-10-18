# Design Guidelines: Telegram Bot Management Dashboard

## Design Approach: Dashboard/Control Panel System

**Selected Framework**: Modern SaaS Dashboard Pattern  
**References**: Vercel Dashboard, Railway, Replit Interface  
**Rationale**: Utility-focused application requiring clear information hierarchy, efficient workflows, and reliable status indicators for managing multiple concurrent processes.

## Core Design Principles

1. **Clarity Over Decoration**: Every element serves a functional purpose
2. **Immediate Feedback**: Real-time status updates and clear action confirmations
3. **Efficient Workflows**: Minimal clicks between adding, editing, and managing bots
4. **Information Density**: Balanced presentation without overwhelming users

## Color Palette

**Dark Mode (Primary)**
- Background: 222 15% 10% (deep charcoal)
- Surface: 222 15% 14% (cards/panels)
- Surface Elevated: 222 15% 18% (active states)
- Border: 222 10% 25% (subtle divisions)
- Text Primary: 0 0% 98% (high contrast)
- Text Secondary: 0 0% 70% (labels, meta)

**Light Mode**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Border: 220 10% 88%
- Text Primary: 222 15% 15%
- Text Secondary: 222 10% 45%

**Status Colors**
- Success (Bot Running): 142 76% 36% (green)
- Warning (Bot Paused): 38 92% 50% (amber)
- Error (Bot Failed): 0 84% 60% (red)
- Info: 221 83% 53% (blue)

**Accent Color**
- Primary Action: 262 83% 58% (vibrant purple/violet)
- Primary Hover: 262 83% 65%

## Typography

**Font Family**
- Primary: 'Inter', system-ui, sans-serif (via Google Fonts CDN)
- Monospace: 'JetBrains Mono', 'Fira Code', monospace (for bot tokens, commands)

**Type Scale**
- Page Title: text-3xl font-bold (30px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base (16px)
- Labels/Meta: text-sm (14px)
- Captions: text-xs (12px)

## Layout System

**Spacing Primitives**: Tailwind units 2, 4, 6, 8, 12, 16, 20, 24  
**Common Patterns**:
- Component padding: p-6 or p-8
- Section gaps: gap-6 or gap-8
- Vertical spacing: space-y-6
- Button padding: px-6 py-3

**Grid Structure**
- Container: max-w-7xl mx-auto px-6
- Bot cards grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Form layouts: Single column max-w-2xl for focused input

## Component Library

### Navigation/Header
- Fixed top header with app title "Telegram Bot Manager" (text-xl font-bold)
- Right-side: Add Bot button (primary purple), settings icon
- Background: Surface color with subtle bottom border
- Height: h-16
- Padding: px-6

### Bot Card (Primary Component)
- Background: Surface elevated
- Border: 1px border color with rounded-lg
- Padding: p-6
- Structure:
  - Header: Bot name (font-semibold text-lg) + status badge
  - Meta row: Bot username (@username) in text-sm text-secondary
  - Commands count indicator: "5 commands configured"
  - Status indicator: Colored dot + text (Running/Stopped/Error)
  - Action buttons row: Edit, Toggle On/Off, Delete
- Hover state: Subtle border color shift (border-primary/20)

### Status Badge
- Inline-flex items-center gap-2
- Rounded-full px-3 py-1
- Small text (text-xs font-medium)
- Colored dot (w-2 h-2 rounded-full) + status text
- Background: Status color with 10% opacity

### Forms
- Input fields: 
  - Background: Surface (dark mode) or white (light mode)
  - Border: 1px border color, rounded-md
  - Padding: px-4 py-3
  - Focus: border-primary ring-2 ring-primary/20
  - Dark mode: Maintain consistent dark background
- Labels: text-sm font-medium mb-2 text-secondary
- Required indicators: text-red-500 asterisk
- Helper text: text-xs text-secondary mt-1

### Buttons
- Primary: bg-primary hover:bg-primary-hover text-white rounded-md px-6 py-3 font-medium
- Secondary: border border-border bg-transparent hover:bg-surface-elevated
- Danger: bg-red-600 hover:bg-red-700 (for delete actions)
- Icon buttons: p-2 rounded-md hover:bg-surface-elevated

### Modal/Dialog
- Overlay: Semi-transparent backdrop (bg-black/50)
- Panel: Surface color, rounded-lg, max-w-2xl
- Padding: p-8
- Header: text-xl font-semibold mb-6
- Footer actions: Right-aligned button group (gap-3)

### Empty State
- Centered content: flex flex-col items-center justify-center py-20
- Icon: Large subtle icon (w-16 h-16 text-secondary/50)
- Message: text-lg text-secondary
- CTA: Primary button "Add Your First Bot"

### Command Editor (within bot edit modal)
- List of command pairs (command → response)
- Each row: Two inputs side-by-side (grid-cols-2 gap-4)
- Add command button: Secondary style with + icon
- Remove button: Small icon button (text-red-500)

## Page Structure

### Main Dashboard View
1. Header (fixed top)
2. Content area (pt-24 to clear header)
   - Title section: "Your Bots" + count badge
   - Add Bot CTA (if empty state)
   - Bot cards grid (responsive 1→2→3 columns)
3. No traditional footer (dashboard doesn't need one)

### Add/Edit Bot Modal
- Bot Name input (required)
- Bot Token input (monospace font, required)
- Description textarea (optional)
- Commands editor section
- Save/Cancel actions

## Icons
Use **Heroicons** (outline style) via CDN for:
- Plus (add bot)
- Pencil (edit)
- Trash (delete)
- Power (toggle on/off)
- Check circle (success)
- Exclamation circle (warning)
- X circle (error)
- Cog (settings)

## Interactions & States

- Card hover: Subtle scale (scale-[1.02]) and border glow
- Button loading: Spinner icon + disabled state
- Toggle switches: Smooth transition with status color background
- Form validation: Real-time with error messages below inputs
- Success notifications: Toast-style top-right notifications (auto-dismiss 3s)

## Accessibility
- Dark mode as default with light mode toggle in header
- All interactive elements: Clear focus rings (ring-2 ring-primary)
- Status indicators: Both color AND icon/text for color-blind users
- Form errors: Visible and announced
- Keyboard navigation: Full support (Tab, Enter, Escape)

## Images
**No hero image needed** - This is a functional dashboard that should prioritize immediate access to bot management tools. The interface should present the bot list or empty state immediately upon loading.