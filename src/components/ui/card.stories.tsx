import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const meta = {
  title: "Atoms/Card",
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const PersianProfile: Story = {
  render: () => (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>پروفایل کاربر</CardTitle>
        <CardDescription>
          اطلاعات حساب کاربری و تنظیمات اعلان‌ها
        </CardDescription>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        نام: آریان رضایی — نقش: مدیر محصول — زبان: فارسی / English
      </CardContent>
      <CardFooter className="gap-2">
        <Button>ذخیره</Button>
        <Button variant="outline">انصراف</Button>
      </CardFooter>
    </Card>
  ),
}
