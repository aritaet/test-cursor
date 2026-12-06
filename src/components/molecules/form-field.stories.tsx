import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  TextInputField,
  TextTextareaField,
} from "@/components/molecules/form-field"

const meta = {
  title: "Molecules/FormField",
  component: TextInputField,
  args: {
    id: "full-name",
    label: "نام و نام خانوادگی",
    placeholder: "مثلاً آریان رضایی",
    description: "نام کامل به فارسی وارد شود",
  },
} satisfies Meta<typeof TextInputField>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithError: Story = {
  args: {
    id: "email",
    label: "ایمیل",
    type: "email",
    defaultValue: "invalid@",
    error: "فرمت ایمیل معتبر نیست",
    description: undefined,
  },
}

export const Textarea: Story = {
  render: () => (
    <TextTextareaField
      id="notes"
      label="توضیحات"
      placeholder="یادداشت خود را بنویسید..."
      description="حداکثر ۵۰۰ کاراکتر"
    />
  ),
}
