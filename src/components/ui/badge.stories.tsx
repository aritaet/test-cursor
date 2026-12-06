import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Badge } from "@/components/ui/badge"

const meta = {
  title: "Atoms/Badge",
  component: Badge,
  args: {
    children: "فعال",
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>اصلی</Badge>
      <Badge variant="secondary">ثانویه</Badge>
      <Badge variant="outline">حاشیه‌دار</Badge>
      <Badge variant="destructive">خطا</Badge>
      <Badge variant="ghost">شفاف</Badge>
    </div>
  ),
}
