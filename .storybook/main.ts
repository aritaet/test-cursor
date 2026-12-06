import { defineMain } from "@storybook/nextjs-vite/node"
import tailwindcss from "@tailwindcss/vite"
import type { PluginOption } from "vite"

export default defineMain({
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  async viteFinal(config) {
    config.plugins = [...(config.plugins ?? []), tailwindcss() as PluginOption]
    return config
  },
})
