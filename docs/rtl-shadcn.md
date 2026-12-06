# shadcn/ui RTL Guide

This project enables **official** shadcn RTL via `components.json`:

```json
{
  "rtl": true,
  "style": "base-nova"
}
```

## How it works

When you run `pnpm dlx shadcn@latest add <component>`, the CLI rewrites physical classes to logical ones (`ml` → `ms`, `left` → `start`, `text-left` → `text-start`, slide animations to start/end).

Do **not** treat `dir="rtl"` alone as RTL support. Direction attributes are still required for portals and providers; class conversion comes from the CLI.

## App setup

1. `lang="fa"` and `dir="rtl"` on `<html>`
2. Wrap the tree with `DirectionProvider direction="rtl"`
3. Use a Persian-capable font (Vazirmatn)
4. Pass `dir` into portal surfaces (dialog, tooltip, dropdown, select) — already wired via `useDirection()`

## Icons

Use `getRTLIcon()` from `@/lib/rtl` for arrows/chevrons, and/or `rtl:rotate-180` on directional icons.

## Manual exceptions

Calendar, Pagination, and Sidebar may need manual RTL work after install. Prefer the component docs + `pnpm dlx shadcn@latest migrate rtl` for older files.

## Known animation caveat

`tw-animate-css` logical slide utilities can misbehave in portals. Always set `dir` on portal content (already done for core overlays).
