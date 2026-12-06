import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { getRTLIcon } from "@/lib/rtl"

const meta = {
  title: "Atoms/DropdownMenu",
  component: DropdownMenu,
} satisfies Meta<typeof DropdownMenu>

export default meta
type Story = StoryObj<typeof meta>

const StartChevronIcon = getRTLIcon("chevron", "start")

export const Actions: Story = {
  render: () => (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        عملیات
        <StartChevronIcon className="rtl:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-40">
        <DropdownMenuLabel>مدیریت</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>ویرایش</DropdownMenuItem>
        <DropdownMenuItem>اشتراک‌گذاری</DropdownMenuItem>
        <DropdownMenuItem variant="destructive">حذف</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
}
