import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"

import { FormField } from "@/components/molecules/form-field"
import { Input } from "@/components/ui/input"

type InputWithSuffixProps = {
  label: string
  suffix: ReactNode
  description?: ReactNode
  error?: string
  id?: string
} & Omit<ComponentProps<typeof Input>, "children">

/** Labeled input with an in-field suffix (e.g. تومان). */
export function InputWithSuffix({
  label,
  suffix,
  description,
  error,
  id,
  className,
  ...inputProps
}: InputWithSuffixProps) {
  return (
    <FormField label={label} description={description} error={error} htmlFor={id}>
      <div className="relative" dir={inputProps.dir}>
        <Input
          id={id}
          aria-invalid={Boolean(error)}
          className={cn("ps-14", className)}
          {...inputProps}
        />
        <span className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-2.5 text-sm text-muted-foreground">
          {suffix}
        </span>
      </div>
    </FormField>
  )
}
