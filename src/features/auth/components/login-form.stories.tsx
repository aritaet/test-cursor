import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { LoginForm } from "@/features/auth/components/login-form"

const meta = {
  title: "Features/Auth/LoginForm",
  component: LoginForm,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof LoginForm>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
