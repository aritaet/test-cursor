import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SiteHeader } from "@/components/organisms/site-header"

const meta = {
  title: "Organisms/SiteHeader",
  component: SiteHeader,
  args: {
    title: "استارتر فرانت‌اند",
  },
} satisfies Meta<typeof SiteHeader>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
