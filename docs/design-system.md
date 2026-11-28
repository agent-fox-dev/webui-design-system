# The design system

The look and feel of Alexandria, as files to copy. Every part described here
is shown on the `/components` page of the running application.

## The idea

- **shadcn/ui's theme, warmed.** Every grey carries a trace of warmth (a chroma
  of at most 0.01). Nothing is pure grey on pure white.
- **Two levels of surface.** The page (`--background`) is a shade under what
  sits on it (`--card`): the header, lists, tables, boxes. A surface has a
  hairline border and one faint shadow. There are no other shadows, no
  gradients and no blurs.
- **One brand colour**, a terracotta, kept to the mark, the line under the
  current tab, highlights and the text selection. Links, buttons and focus
  rings are neutral; the main action of a screen is the dark primary button.
- **One typeface**, the system's. Small text (14 px), generous whitespace.
- **Motion with a spring**, on transform and opacity only, and none of the
  travel when the system asks for reduced motion.
- **Light and dark follow the system** (`prefers-color-scheme`). There is no
  switch and no `.dark` class.

## The files

| File | Holds |
|---|---|
| `src/web/theme.css` | Loads Tailwind; the colour, radius and shadow variables in light and dark; their Tailwind names |
| `src/web/motion.css` | GodUI's easings, durations and keyframes |
| `src/web/styles.css` | Defaults of plain elements (Tailwind resets them), the frame of a page, the shared parts |
| `src/web/components/ui/` | Vendored components |
| `src/web/components/` | `AppShell`, `Icon`, `Mark`, `BarChart`, `TrendChart` |
| `src/web/confirm.tsx` | `ConfirmProvider`, `useConfirm` |
| `src/web/app.css` | Not part of the design system: one application's own styles |

`main.tsx` imports `theme.css`, `styles.css`, `app.css`, in that order. All
rules sit in Tailwind's layers (`base`, `components`), so a utility class on an
element always wins over them.

## Tokens

Colours are variables on `:root`, defined twice (light, dark) in `theme.css`.
Each is also a Tailwind colour: `--muted-foreground` is `text-muted-foreground`,
`--card` is `bg-card`, and so on.

| Variable | For |
|---|---|
| `--background`, `--foreground` | The page and its text |
| `--card`, `--card-foreground` | A surface on the page |
| `--popover`, `--popover-foreground` | Menus, dialogs, toasts |
| `--primary`, `--primary-foreground` | The main action's button |
| `--secondary`, `--accent`, `--muted` | Quiet fills: a secondary button, a hovered row, a code span |
| `--muted-foreground` | Secondary text |
| `--border`, `--input`, `--ring` | Hairlines, field outlines, the focus ring |
| `--destructive` | What destroys, and errors |
| `--warning` * | What is still under way |
| `--brand` * | The one brand colour |
| `--shadow-surface` * | The lift of a surface |
| `--chart-1` … `--chart-5` | Series colours for charts that need more than two |
| `--radius` | The base radius (0.625rem); `rounded-sm/md/lg/xl` derive from it |

\* Not shadcn/ui's own: a component added from a registry does not know them.
These three have no Tailwind utility; use `var(--brand)` in CSS or
`text-(--brand)` in a class.

To rebrand, change `--brand` in both blocks. To remove the brand colour, set it
to `var(--foreground)`. To change the roundness, change `--radius`.

Motion tokens (`motion.css`): durations `--godui-duration-fast` (150 ms),
`-base` (260 ms), `-slow` (380 ms); easings `--ease-spring-snappy`,
`--ease-spring-smooth`, `--ease-spring-bouncy`, `--ease-out-expo` (as Tailwind
`ease-spring-snappy` and so on); and animations such as
`animate-godui-fade-scale-in`.

## Components (`components/ui/`)

| Component | From | Notes |
|---|---|---|
| `Button`, `buttonVariants` | GodUI | Variants `default`, `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `xs`, `sm`, `default`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`. `buttonVariants()` styles a link as a button |
| `Input`, `Textarea` | GodUI | `aria-invalid` shows the error state |
| `DropdownMenu…` | GodUI | Items, checkbox and radio items, submenus, `variant="destructive"` |
| `AlertDialog…` | GodUI | Use it through `useConfirm` |
| `Toaster` | GodUI (Sonner) | Mounted once in `App.tsx`; call `toast()` from `sonner` |
| `Card…`, `Badge`, `Alert…`, `Label`, `NativeSelect…`, `Spinner` | shadcn/ui | |

They are vendored: source files copied in, formatted and linted with the rest.
Add another with `npx shadcn@latest add @godui/<name>` (GodUI's animated
version, when it has one) or `npx shadcn@latest add <name>`; `components.json`
names both registries. GodUI's Sonner would read the theme from `next-themes`;
the vendored file asks for the system's theme instead.

## The frame

`AppShell` (`components/AppShell.tsx`) is the frame of every signed-in page:

```tsx
<AppShell sections={SECTIONS} location={location} actions={<SearchBox />}>
  {page}
</AppShell>
```

- The header is one line: the mark, a tab per section, then `actions` and the
  account menu. It stays at the top while the page scrolls, on screens wider
  than a phone.
- Under 78rem the tabs show only their icons (the label becomes the tooltip).
  Under 48rem the tabs drop to a line of their own and scroll sideways.
- The page is centred, at most 63.25rem wide. Wrap a reading page in
  `.reading` for a 48rem measure.

Classes: `.shell`, `.site-header`, `.brand`, `.site-nav`, `.site-nav-item`,
`.site-nav-label`, `.site-header-actions`, `.page`.

## Shared parts (`styles.css`)

| Class | What it is |
|---|---|
| `.surface` | A box that lifts off the page: border, `--card`, the shadow |
| `.list-box`, `.list-row` | Rows of one bordered box |
| `.data-table` (`.number` on a cell) | A table of data: quiet headers, hairlines, right-aligned numbers. Put it in a `.surface` with `overflow-hidden` |
| `.blankslate`, `.empty` | What stands in when there is nothing yet; `.empty` adds a dashed outline |
| `.stacked-form`, `.inline-form`, `.form-control`, `.form-caption` | A label over each field; a field and its button on one line; a caption under a field |
| `.search` | A search box: icon, input, the key that focuses it |
| `.actions` | A row of buttons |
| `.action-item`, `.action-item-danger` | An item of a list of actions on a page, in the look of a menu's |
| `.facts` | A `<dl>` of names and values |
| `.meta-line` | A line of small facts with dots between them |
| `.counter` | A count in a pill |
| `.state`, `.state-pending` | A state in words; pending takes `--warning` |
| `.sections` | A page of `<h2>` sections, each under a hairline |
| `.danger-zone` | The red box at the end of a page for what cannot be undone |
| `.dropzone` (`.is-dragging`) | Where a file is dropped or chosen |
| `.notice-box`, `.panel` | A message with its action on one line; a spaced block |
| `.signin`, `.signin-card`, `.signin-box` | The sign-in page |
| `.chart-grid` | Charts and tables two to a row, one on a phone |
| `.bar-chart`, `.trend-chart` | Used by `BarChart` and `TrendChart` |
| `.markdown` | Rendered text: keeps lists, quotes and table borders |
| `.muted`, `.lead`, `.notice`, `.secret`, `.visually-hidden` | Muted text; a muted line under a title; an error line; a secret shown once; text for screen readers only |

Plain elements are styled too: headings, `a`, `code`, `pre`, `kbd`, `mark`,
`hr`, and the focus outline.

## Icons, charts, confirmations

- `<Icon name="settings" />` draws one of the line icons of `Icon.tsx` at
  16 px in the text's colour. Add an icon by adding its 24-unit paths to
  `PATHS`. `<Mark />` is the application's mark.
- `<BarChart title bars caption />` and `<TrendChart title days series kind />`
  (`bars`, `stacked` or `lines`) draw inline SVG in the theme's colours, each
  with a visually hidden table of the same numbers.
- `const confirm = useConfirm()` then
  `if (await confirm({ title, description, action: 'Delete' })) …` asks with
  the one alert dialog that `ConfirmProvider` (in `App.tsx`) shows.

## Where this came from

Alexandria's ADRs record the decisions: adopting shadcn/ui with GodUI
(ADR 08), and warming the theme and adding one brand colour (ADR 09). This
template carries `theme.css` and `motion.css` unchanged, the vendored
components unchanged, and the generic rules of Alexandria's `styles.css`;
what belonged to a link library (link cards, the reader, topics) stayed there.
