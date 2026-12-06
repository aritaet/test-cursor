import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { PageShell } from "@/components/templates/page-shell"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const meta = {
  title: "Templates/PageShell",
  component: PageShell,
} satisfies Meta<typeof PageShell>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    title: "داشبورد نمونه",
    children: (
      <Card>
        <CardHeader>
          <CardTitle>خلاصه پروژه</CardTitle>
          <CardDescription>
            قالب صفحه بدون منطق دامنه؛ فقط ساختار و ناوبری
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2">
          <Button>اقدام اصلی</Button>
          <Button variant="outline">جزئیات</Button>
        </CardContent>
      </Card>
    ),
  },
}
