import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { MoneyAmount } from "@/components/atoms/money-amount"

const meta = {
  title: "Atoms/MoneyAmount",
  component: MoneyAmount,
  args: {
    amountRial: 500_000,
    showSign: true,
  },
} satisfies Meta<typeof MoneyAmount>

export default meta
type Story = StoryObj<typeof meta>

export const Positive: Story = {
  name: "Positive (green)",
  args: {
    tone: "positive",
    amountRial: 500_000,
  },
}

export const Negative: Story = {
  name: "Negative (red)",
  args: {
    tone: "negative",
    amountRial: 250_000,
  },
}

export const Neutral: Story = {
  args: {
    tone: "neutral",
    amountRial: 1_250_000,
    showSign: false,
  },
}

export const AllTones: Story = {
  render: () => (
    <div className="flex flex-col gap-3 text-sm">
      <MoneyAmount amountRial={500_000} tone="positive" />
      <MoneyAmount amountRial={250_000} tone="negative" />
      <MoneyAmount amountRial={1_250_000} tone="neutral" showSign={false} />
    </div>
  ),
}
