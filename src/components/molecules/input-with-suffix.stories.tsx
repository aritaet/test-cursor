import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { InputWithSuffix } from "@/components/molecules/input-with-suffix"

const meta = {
  title: "Molecules/InputWithSuffix",
  component: InputWithSuffix,
  args: {
    id: "amount",
    label: "مبلغ",
    suffix: "تومان",
    dir: "ltr",
    inputMode: "numeric",
    placeholder: "مثلاً 50000",
    className: "text-start tabular-nums",
  },
} satisfies Meta<typeof InputWithSuffix>

export default meta
type Story = StoryObj<typeof meta>

export const TomanSuffix: Story = {}
