import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { getRTLIcon } from "@/lib/rtl"

const meta = {
  title: "Atoms/Button",
  component: Button,
  args: {
    children: "ذخیره تغییرات",
  },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "outline",
        "secondary",
        "ghost",
        "destructive",
        "link",
      ],
    },
    size: {
      control: "select",
      options: ["default", "xs", "sm", "lg", "icon"],
    },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button>اصلی</Button>
      <Button variant="secondary">ثانویه</Button>
      <Button variant="outline">حاشیه‌دار</Button>
      <Button variant="ghost">شفاف</Button>
      <Button variant="destructive">حذف</Button>
      <Button variant="link">پیوند</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">خیلی کوچک</Button>
      <Button size="sm">کوچک</Button>
      <Button size="default">پیش‌فرض</Button>
      <Button size="lg">بزرگ</Button>
    </div>
  ),
}

export const LoadingAndDisabled: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Button disabled>در حال ارسال...</Button>
      <Button variant="outline" disabled>
        غیرفعال
      </Button>
    </div>
  ),
}

const StartArrowIcon = getRTLIcon("arrow", "start")

export const WithDirectionalIcon: Story = {
  render: () => (
    <Button>
      ادامه
      <StartArrowIcon data-icon="inline-end" className="rtl:rotate-180" />
    </Button>
  ),
}
