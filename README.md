# Fluxo UI

A comprehensive, accessible React component library built with TypeScript. Includes **120+ production-ready UI components**, a custom state management solution, a dependency injection container, 12 color themes, dark mode, and full keyboard navigation.

- **Website & Live Demos:** [fluxo-ui.utilsware.com](https://fluxo-ui.utilsware.com/)
- **Repository:** [github.com/shridhar-tl/fluxo-ui](https://github.com/shridhar-tl/fluxo-ui)

## Highlights

- 120+ accessible, production-ready components
- Full TypeScript support with first-class types
- 12 built-in color themes + dark mode out of the box
- Custom state management (batched updates, computed properties, middleware)
- Dependency injection container with singleton, scoped & transient lifetimes
- WAI-ARIA compliant, keyboard navigable
- Tree-shakable with multiple entry points (`fluxo-ui/charts`, `fluxo-ui/editors`, `fluxo-ui/chat`, `fluxo-ui/hooks`, `fluxo-ui/store`, `fluxo-ui/icons`, ...)

## Prerequisites

- **React** `>= 18.0.0`
- **react-dom** `>= 18.0.0`

Optional peer dependencies (only needed if you use the related components):

- `html2canvas` — for image/canvas export features

## Installation

Using **npm**:

```bash
npm install fluxo-ui
```

Using **yarn**:

```bash
yarn add fluxo-ui
```

Using **pnpm**:

```bash
pnpm add fluxo-ui
```

Using **bun**:

```bash
bun add fluxo-ui
```

### Cherry-Pick Components (`fluxo-cli`)

Prefer to vendor individual components into your repo instead of taking a runtime dependency on `fluxo-ui`? Use the standalone **[fluxo-cli](https://www.npmjs.com/package/fluxo-cli)** package — `npx fluxo-cli add button` drops real source files into your project. See [fluxo-ui.utilsware.com/cli-usage](https://fluxo-ui.utilsware.com/cli-usage) for the full walkthrough.

## Usage

Import a component and use it — its styles are applied automatically. There is no required global stylesheet import: each component ships its own CSS along with the base design tokens and dark-mode support, and your bundler includes only the CSS for the components you actually import.

```tsx
import { Button, TextInput } from 'fluxo-ui';

export default function App() {
    return (
        <div>
            <TextInput placeholder="Enter your name" />
            <Button label="Submit" />
        </div>
    );
}
```

### Using a theme

Components render in the default blue palette out of the box. To switch to another brand theme, import that theme's CSS once at your app entry, then add the matching class to the `body` element:

```tsx
import 'fluxo-ui/themes/purple';

document.body.classList.add('theme-purple');
```

Each theme is its own import, so only the theme you use is bundled:

| Import                    | Class                                     |
| ------------------------- | ----------------------------------------- |
| `fluxo-ui/themes/blue`    | `theme-blue` (default — already included) |
| `fluxo-ui/themes/green`   | `theme-green`                             |
| `fluxo-ui/themes/orange`  | `theme-orange`                            |
| `fluxo-ui/themes/purple`  | `theme-purple`                            |
| `fluxo-ui/themes/lara`    | `theme-lara`                              |
| `fluxo-ui/themes/indigo`  | `theme-indigo`                            |
| `fluxo-ui/themes/rose`    | `theme-rose`                              |
| `fluxo-ui/themes/amber`   | `theme-amber`                             |
| `fluxo-ui/themes/teal`    | `theme-teal`                              |
| `fluxo-ui/themes/emerald` | `theme-emerald`                           |
| `fluxo-ui/themes/fuchsia` | `theme-fuchsia`                           |
| `fluxo-ui/themes/slate`   | `theme-slate`                             |

Enable dark mode by adding the `mode-dark` class (it works with or without a brand theme):

```tsx
document.body.classList.add('theme-purple', 'mode-dark');
```

To make every theme available at runtime (for a theme switcher), import the all-themes bundle instead of an individual theme:

```tsx
import 'fluxo-ui/styles';
```

### Global managers (snackbar, tooltip, context menu)

Mount the managers once at your app root, then trigger them imperatively from anywhere:

```tsx
import { SnackbarManager, showSnackbar } from 'fluxo-ui';

function Root() {
    return (
        <>
            <SnackbarManager />
            <button onClick={() => showSnackbar({ message: 'Saved!', type: 'success' })}>Save</button>
        </>
    );
}
```

### Charts

Every chart is available from `fluxo-ui/charts`. Import only the charts you render; each one is bundled on its own with its own styles, so unused charts never reach your bundle.

```tsx
import { PolarAreaChart } from 'fluxo-ui/charts';

const visits = [
    { label: 'Search', value: 4200 },
    { label: 'Direct', value: 2900 },
    { label: 'Social', value: 1850 },
];

<PolarAreaChart data={visits} ariaLabel="Visits by channel" />;
```

### Bundle report (Vite)

Add `bundleReport` to your Vite config to see what fills your production bundle. Every `vite build` writes one self-contained HTML file that you open in a browser, with no server needed.

```ts
// vite.config.ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { bundleReport } from 'fluxo-ui/vite-plugin';

export default defineConfig({
    plugins: [react(), bundleReport({ outputPath: 'reports/bundle-report.html' })],
});
```

The report shows:

- **Overview:** a treemap of every package and file, share by package, and the largest output files.
- **fluxo-ui:** each fluxo-ui component in the bundle, its JavaScript and CSS size, and whether your code imports it or another component uses it.
- **Packages and Output files:** every package, source file and output file, with raw, gzip and brotli sizes.
- **Findings:** packages bundled more than once, and fluxo-ui styles bundled without the component code that uses them.

Click any file to see the import chain from your entry point to that file.

To turn the report on or off without editing the config, set `FLUXO_BUNDLE_REPORT` in a `.env` file (or `.env.production`, or the shell). It takes priority over the `enabled` option:

```bash
# .env
FLUXO_BUNDLE_REPORT=false
```

| Option | Default | Description |
| --- | --- | --- |
| `enabled` | `true` | Write the report. `FLUXO_BUNDLE_REPORT=true` or `false` in `.env` or the shell takes priority. |
| `outputPath` | `'bundle-report.html'` | Report path, relative to the Vite root. Keep it outside `build.outDir` so it is not deployed. |
| `title` | `'<package name> bundle report'` | Report heading and page title. |
| `open` | `false` | Open the report in your browser after the build. |
| `gzip` / `brotli` | `true` | Measure compressed sizes. |
| `theme` | `'auto'` | `'auto'`, `'light'` or `'dark'`. |
| `locale` | `'en-US'` | Locale for sizes, percentages and dates. |
| `failOnWarnings` | `false` | Fail the build when the Findings tab reports a problem. |

### Hooks

```tsx
import { useDebounce, useMobile, useClickOutside } from 'fluxo-ui/hooks';

const debouncedQuery = useDebounce(query, 300);
const isMobile = useMobile();
```

### State management

```tsx
import { create } from 'fluxo-ui/store';

const useCounter = create({ count: 0 });

function Counter() {
    const count = useCounter((s) => s.count);
    return <button onClick={() => useCounter.setState({ count: count + 1 })}>{count}</button>;
}
```

## Components

> For live examples, props, and API documentation for each component, visit [fluxo-ui.utilsware.com](https://fluxo-ui.utilsware.com/).

### Form Inputs

| Component             | Description                                                                |
| --------------------- | -------------------------------------------------------------------------- |
| Text Input            | Single-line text field with validation and icons                           |
| Numeric Input         | Number input with step buttons and formatting                              |
| Masked Input          | Input with format masks (phone, date, etc.)                                |
| Password              | Password field with visibility toggle and optional strength meter          |
| Password Strength     | Configurable strength meter with allowed-aware tips                        |
| Password Requirements | Live rules checklist with confirm-password and bundled strength meter      |
| Textarea              | Multi-line text area with auto-resize                                      |
| Field Label           | Accessible form field labels and hints                                     |
| Input Group           | Group inputs with addons and buttons                                       |
| Slider                | Single/range slider with marks and labels                                  |
| Rating                | Star/heart/thumb rating with fractional precision                          |
| Signature Pad         | Canvas signature capture with smooth strokes, color and thickness variants |
| Week Day Selector     | Compact weekday picker with single or multi-day selection                  |

### Selection

| Component           | Description                                    |
| ------------------- | ---------------------------------------------- |
| Checkbox            | Standard checkbox with label and indeterminate |
| MultiState Checkbox | Cycle through multiple states on click         |
| Radio Button        | Single-selection radio groups                  |
| Input Switch        | Toggle switch with on/off states               |
| Select Button       | Button-style single/multi selection            |
| Toggle Button       | Pressable toggle with icon support             |
| Dropdown            | Single select dropdown with search             |
| Multiselect         | Multi-item selection with chips                |
| Autocomplete        | Input with filtered suggestions                |
| List Box            | Scrollable selection list                      |
| Chips               | Tag-style input for multiple values            |

### Date, Time & Color

| Component         | Description                                                                            |
| ----------------- | -------------------------------------------------------------------------------------- |
| Date Picker       | Single date picker with presets, constraints, highlights, locales and month/year modes |
| Date Range Picker | Date range selection with presets                                                      |
| Time Picker       | 12/24 hour time picker with step increments                                            |
| Color Picker      | HSV canvas with hex/RGB inputs and swatches                                            |
| Calendar          | Full-featured event calendar                                                           |

### Data & Reports

| Component      | Description                                                                              |
| -------------- | ---------------------------------------------------------------------------------------- |
| Table          | Data grid with sort, filter, pagination                                                  |
| Pivot Table    | Aggregation, pivoting, expand/collapse                                                   |
| TreeView       | Hierarchical tree with expand/collapse                                                   |
| Tree Table     | Virtualized hierarchical data grid with lazy loading, selection, editing and aggregation |
| Column Resizer | Drag and keyboard handle that resizes table header columns                               |
| PDF Toolkit    | Generate PDF documents from code or from an existing HTML table                          |
| Report Builder | Visual report designer with datasource plugins, parameters, and JSON export              |
| Report Viewer  | Renders report definitions with sorting, drill-through, PDF export, and parameters       |

### Editors

Import the editors from `fluxo-ui/editors`: `import { MarkdownEditor } from 'fluxo-ui/editors';`

| Component       | Description                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------- |
| Markdown Editor | Markdown editor and preview with toolbar, upload, and split view                              |
| HTML Editor     | WYSIWYG rich text editor with full formatting, tables, images, and sanitized preview          |
| JSON Editor     | Interactive JSON viewer and editor                                                            |
| Diff Viewer     | High-performance text diff with unified, split, inline variants and large-file virtualization |

### Boards & Timelines

| Component         | Description                                                                          |
| ----------------- | ------------------------------------------------------------------------------------ |
| Gantt Chart       | Project timeline and task visualization                                              |
| Kanban Board      | Drag-and-drop task board with columns                                                |
| Flow Designer     | Visual builder for workflows and chatbot flows with free canvas and pipeline layouts |
| Resource Timeline | Day-based scheduler with rows per resource, drag to reschedule and reassign          |
| Timeline          | Vertical/horizontal event sequence                                                   |

### Charts

| Component        | Description                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| Bar Chart        | Vertical and horizontal bar charts with grouped, stacked, 100% stacked and grouped stacks, combo line series on a secondary axis, reference lines and bands, gradient and pattern fills, value label positions and a toggleable legend |
| Line Chart       | Line, spline, step and area charts with stacked and 100% areas, numeric, time and category axes, log scale, dual axes, threshold zones, drag-to-zoom with a range navigator, reference lines and bands, end labels and downsampling for huge datasets |
| Donut Chart      | Donut, pie, semicircle and gauge charts with padded and rounded slices, collision-free outside labels, a total or active-slice center, a nested breakdown ring, grouping into Other, selectable exploded slices and a toggleable legend |
| Radar Chart      | Radar and spider charts with polygon or circular grids, smooth shapes, shared or per-axis scales, reference rings, value labels, axis and point tooltips and a toggleable legend |
| Polar Area Chart | Polar area and coxcomb charts with stacked series for wind roses, full circles or any sector, inner radius, padded and rounded wedges, linear or area scales, reference rings, category and value labels and a toggleable legend |
| Scatter & Bubble Chart | Scatter and bubble charts with several series, marker shapes, area-scaled bubbles, linear and log axes, regression trend lines, connected points, point labels, reference lines and bands, box zooming and a toggleable legend |
| Sparkline        | Mini inline trend charts for KPI cards and table cells — line, area, bar, win/loss, bullet, pie |
| Treemap          | Hierarchical data as nested tiles sized by value, with drill-down, color scales and legends     |
| Waffle Chart     | Part-to-whole grid chart with cell shapes, icon pictograms, unit mode and a toggleable legend   |
| Heatmap          | Matrix and calendar heatmaps with color scales, legends, summaries and selection                |

### Gauges & Progress

| Component       | Description                                                                     |
| --------------- | ------------------------------------------------------------------------------- |
| Progress Bar    | Determinate and indeterminate progress                                          |
| Countdown Timer | Progress-aware countdown with circular, linear, segmented, and numeric variants |
| Knob            | Circular value indicator with optional drag editing                             |
| Activity Gauge  | Concentric multi-series ring chart                                              |

### Codes

| Component  | Description                                                               |
| ---------- | ------------------------------------------------------------------------- |
| QR Code    | Encode any string with optional logo overlay                              |
| QR Scanner | Scan QR codes with the device camera using the native BarcodeDetector API |
| Barcode    | Six 1D symbologies with built-in validation                               |

### Media

| Component    | Description                                                          |
| ------------ | -------------------------------------------------------------------- |
| Avatar       | Circular image / initials / icon with status dots and group overflow |
| Carousel     | Image/video slider with thumbnails                                   |
| Lightbox     | Hover/click preview with zoom-out                                    |
| Image Editor | Crop, rotate, blur, annotate images                                  |
| Canvas Draw  | Drawing and annotation overlay                                       |
| File Upload  | Drag-and-drop file upload zone                                       |

### Data Display

| Component | Description                                                                       |
| --------- | --------------------------------------------------------------------------------- |
| Tag       | Labels with seven variants, icons, avatars, counts, closable and grouped overflow |
| Badge     | Counts, dots and status indicators anchored to any element                        |
| Chip      | Filter, choice, input and action chips with keyboard-navigable groups             |

### Navigation

| Component  | Description                                                     |
| ---------- | --------------------------------------------------------------- |
| Tab View   | Tabbed content with multiple variants                           |
| Stepper    | Multi-step wizard navigation                                    |
| Breadcrumb | Navigation breadcrumb trail                                     |
| Pagination | Page navigation with page size, page jump and six number styles |
| Menu Nav   | Multi-level menu navigation                                     |
| Step Tour  | Guided UI walkthroughs                                          |

### Feedback

| Component           | Description                                                                     |
| ------------------- | ------------------------------------------------------------------------------- |
| Alert               | Contextual messages with six variants, actions, details, dismiss and auto-close |
| Snackbar            | Toast notifications                                                             |
| Notification Center | Dropdown notification panel                                                     |
| Page Banner         | Page-level message banners                                                      |
| Tooltip             | Hover/focus information popups                                                  |
| Shimmer / Skeleton  | Loading placeholders and skeletons                                              |
| Empty State         | Placeholder for empty data, errors, success, and first-run states               |

### Overlays

| Component       | Description                                 |
| --------------- | ------------------------------------------- |
| Modal           | Dialog overlays with backdrop               |
| Drawer          | Slide-in panel from any edge                |
| Popover         | Click-triggered content popovers            |
| Confirm Popover | Inline confirmation dialogs                 |
| Overlay Panel   | Anchored panels for details and hover cards |
| Context Menu    | Right-click context menus                   |

### Layout

| Component         | Description                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| App Shell         | Responsive app frame with collapsible, resizable sidebar, mobile drawer, aside and footer      |
| Splitter          | Resizable split panels                                                                         |
| Collapsible Panel | Expand/collapse sections & accordion                                                           |
| Accordion         | Multi-item collapsible panel group with single/multi expand and five visual variants           |
| Card              | Content container with header, body, footer, cover media, and five visual variants             |
| Docked Layout     | VS Code-style panel layout — dock, auto-hide, float, resize, and re-dock panels                |
| Dashboard Layout  | Grid-based dashboard — drag, resize, show/hide widgets with per-breakpoint layouts and presets |
| Resizable         | Generic resize wrapper — 8 handles, axis lock, aspect ratio, grid snap, keyboard               |
| Moveable          | Drag wrapper for any element — bounds, axis lock, drag handle, grid snap, keyboard             |

### Actions

| Component        | Description                                                                      |
| ---------------- | -------------------------------------------------------------------------------- |
| Button           | Primary action element with variants                                             |
| Split Button     | Primary action paired with a related-actions menu                                |
| Toolbar          | Grouped actions, toggles and menus with keyboard navigation and an overflow menu |
| Fab & Speed Dial | Floating action buttons                                                          |
| Dock             | Floating bar of icons with magnification and auto-hide                           |
| Command Palette  | Modal launcher with fuzzy search, recents, and global hotkey                     |
| Scroll To Top    | Floating FAB that returns the user to the top of the page                        |

### Interaction

| Component       | Description                                                  |
| --------------- | ------------------------------------------------------------ |
| Sticky Scroll   | Auto-follows new content but holds when you scroll up        |
| Drag & Drop     | Draggable and droppable containers                           |
| Sortable        | Drag-to-reorder lists and grids                              |
| Deferred View   | Lazy-render with visibility detection                        |
| Infinite Scroll | Load-more on scroll with indicators                          |
| File Browser    | Thumbnail / list / details file & folder browser with upload |
| Animate On View | Scroll-triggered CSS animations                              |

### Chat

Import the chat components from `fluxo-ui/chat`: `import { ChatWindow } from 'fluxo-ui/chat';`

| Component          | Description                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------ |
| Chat Window        | Fully-controlled chat surface with composer, attachments, reactions, replies, and 9 themes |
| Chat Themes        | All 9 built-in themes side by side in light and dark mode                                  |
| Chat Launcher      | 7 floating-button variants to invite users into the chat                                   |
| Chat Conversations | Two-pane inbox with search, pinned, archived, and unread counts                            |
| Multi-Chat         | Render multiple independent chat windows on a single screen                                |
| Chat Templates     | Built-in text/image/file/options/video templates plus your own custom renderers            |

### Mobile

| Component            | Description                                                       |
| -------------------- | ----------------------------------------------------------------- |
| Nav Bar              | Mobile app bar with back, title, actions, and optional sub-row    |
| Mobile Tab Bar       | Bottom navigation with badges + four visual variants              |
| Action Sheet         | iOS / Material / plain bottom action list with destructive states |
| Pull To Refresh      | Promise-aware pull-down refresh with four indicator styles        |
| Swipeable List Item  | Row with reveal-on-swipe actions and full-swipe trigger           |
| Picker               | Wheel / flat / compact picker — single or multi-column            |
| PIN / OTP Input      | Auto-advancing OTP boxes with paste, masking, and error state     |
| Floating Label Input | Material-style floating label — outlined, filled, underlined      |
| Step Dots            | Tiny dot / bar / numbered position indicator                      |
| Touch Ripple         | Drop-in Material ripple wrapper for any tappable surface          |
| Skeleton List        | Nine ready-made skeleton list/card placeholders                   |
| Virtual List         | Windowed list with onEndReached for very long mobile feeds        |
| Safe Area View       | Wrapper that applies env(safe-area-inset-\*) for iOS notches      |

## Hooks & Utilities

| Name              | Description                                    |
| ----------------- | ---------------------------------------------- |
| `useDebounce`     | Debounce value changes with configurable delay |
| `useMobile`       | Detect mobile viewport with auto-resize        |
| `useColorMode`    | Follow the system light / dark color mode      |
| `useClickOutside` | Detect clicks outside a referenced element     |
| `useKeyboard`     | Register global keyboard event handlers        |
| `withFieldLabel`  | HOC to add label, error, hint to any input     |
| `showSnackbar`    | Trigger toast notifications imperatively       |
| `showTooltip`     | Show tooltips programmatically                 |
| `showContextMenu` | Open context menus on right-click              |
| `chartToImage`    | Draw a rendered chart with its legend to a PNG (`fluxo-ui/charts`) |

## State Management

Fluxo UI ships with a lightweight, TypeScript-first state management solution:

- **Basic Store** — simple state container with batched updates, computed properties, and path subscriptions
- **Scoped Stores** — `createStoreContext()` gives every Provider its own store instance, for widgets that appear many times on a page
- **Slices** — compose multiple independent slices into one store with bidirectional sync; each slice is fully usable standalone
- **Model Store** — entity-based store with built-in CRUD, persistence, validation, and list management
- **Middleware** — undo/redo (scoped, grouped, byte-capped), persistence (versioned, scoped, debounced), optimistic updates with rollback, sync (BroadcastChannel / WebSocket / custom transport), schema validation (Zod / Valibot), throttle, debounce, logger, devtools

## Dependency Injection

A class- and factory-based DI container with singleton, scoped, and transient lifetimes, parameterized factories, circular dependency detection, and seamless React integration via `ServiceProvider`, `useService`, and `withServices`.

## License

MIT © Utilsware.com
