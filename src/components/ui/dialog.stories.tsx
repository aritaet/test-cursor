import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const meta = {
  title: "Atoms/Dialog",
  component: Dialog,
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Confirm: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button />}>باز کردن دیالوگ</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>حذف آیتم</DialogTitle>
          <DialogDescription>
            این عمل قابل بازگشت نیست. آیا مطمئن هستید؟
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline">انصراف</Button>
          <Button variant="destructive">حذف</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
}
