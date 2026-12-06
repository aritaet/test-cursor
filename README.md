# Frontend Starter

Next.js App Router starter with official shadcn/ui RTL, Storybook, and pragmatic Atomic Design.

## Stack

- Next.js 16 + React 19 + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (`base-nova`, `rtl: true`)
- Storybook 11 (`@storybook/nextjs-vite`)
- Persian-first UI: `lang="fa"`, `dir="rtl"`, Vazirmatn

## Commands

```bash
pnpm dev                 # Next.js app → http://localhost:3200
pnpm storybook           # Storybook → http://localhost:6010
pnpm build               # Production app build
pnpm build-storybook     # Static Storybook build
pnpm lint                # ESLint
pnpm exec tsc --noEmit   # Type-check
```

## Architecture

See [docs/architecture.md](docs/architecture.md).

| Layer | Path |
| --- | --- |
| shadcn primitives | `src/components/ui/` |
| Atoms / Molecules / Organisms / Templates | `src/components/{atoms,molecules,organisms,templates}/` |
| Features | `src/features/` |
| App routes | `src/app/` |

Do not duplicate shadcn components into `atoms/` just to satisfy Atomic Design. Wrap only when project-specific behavior is needed.

## RTL conventions

- Official CLI RTL: `components.json` has `"rtl": true`
- Add components with: `pnpm dlx shadcn@latest add <name>`
- Use logical classes (`ms`/`me`, `ps`/`pe`, `start`/`end`)
- Portals get `dir` from `useDirection()` (dialog, tooltip, dropdown, select)
- Directional icons: `getRTLIcon()` from `@/lib/rtl` and/or `rtl:rotate-180`
- Details: [docs/rtl-shadcn.md](docs/rtl-shadcn.md)

## Storybook workflow

1. Stories live next to components: `*.stories.tsx`
2. Toolbar globals: **Direction** (RTL default / LTR) and **Theme** (light / dark)
3. After changing a design-system component, update or add its story
4. Titles follow Atomic Design: `Atoms/…`, `Molecules/…`, `Organisms/…`, `Templates/…`, `Features/…`

## Adding a shadcn component

```bash
pnpm dlx shadcn@latest add button
```

Then create `src/components/ui/<name>.stories.tsx` with realistic Persian content and meaningful controls.

## Localization defaults

- Date: Jalali, week starts Saturday
- Time: UTC in server/DB; display Tehran
- Currency: store IRR (Rial); display Toman (÷10)
