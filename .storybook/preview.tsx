import { useEffect, type ReactNode } from "react"

import addonA11y from "@storybook/addon-a11y"
import addonDocs from "@storybook/addon-docs"
import { definePreview } from "@storybook/nextjs-vite"

import { AppProviders } from "../src/components/providers/app-providers"

import "../src/app/globals.css"

const FONT_HREF =
  "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap"

function ensureFontLink() {
  if (typeof document === "undefined") return
  if (document.getElementById("sb-vazirmatn")) return
  const link = document.createElement("link")
  link.id = "sb-vazirmatn"
  link.rel = "stylesheet"
  link.href = FONT_HREF
  document.head.appendChild(link)
  document.documentElement.style.setProperty(
    "--font-sans",
    '"Vazirmatn", ui-sans-serif, system-ui, sans-serif'
  )
}

function ThemeDirectionDecorator({
  children,
  globals,
}: {
  children: ReactNode
  globals: { theme?: string; direction?: string }
}) {
  const theme = globals.theme === "dark" ? "dark" : "light"
  const direction = globals.direction === "ltr" ? "ltr" : "rtl"
  const lang = direction === "rtl" ? "fa" : "en"

  useEffect(() => {
    ensureFontLink()
    document.documentElement.lang = lang
    document.documentElement.dir = direction
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.body.classList.add("font-sans", "bg-background", "text-foreground")
  }, [direction, lang, theme])

  return (
    <div
      dir={direction}
      lang={lang}
      className="min-h-screen bg-background p-6 font-sans text-foreground"
    >
      <AppProviders direction={direction}>{children}</AppProviders>
    </div>
  )
}

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  tags: ["autodocs"],
  parameters: {
    layout: "fullscreen",
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: "todo",
    },
  },
  initialGlobals: {
    direction: "rtl",
    theme: "light",
  },
  globalTypes: {
    direction: {
      name: "Direction",
      description: "Text direction",
      toolbar: {
        icon: "globe",
        items: [
          { value: "rtl", title: "RTL (Persian)" },
          { value: "ltr", title: "LTR" },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      name: "Theme",
      description: "Color theme",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        dynamicTitle: true,
      },
    },
  },
  decorators: [
    (story, context) => (
      <ThemeDirectionDecorator globals={context.globals}>
        {story()}
      </ThemeDirectionDecorator>
    ),
  ],
})
