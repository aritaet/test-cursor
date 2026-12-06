import type { ComponentProps, ReactNode } from "react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

type FormFieldProps = {
  label: string
  description?: ReactNode
  error?: string
  htmlFor?: string
  children?: ReactNode
}

/** Labeled form control with optional description and error. */
export function FormField({
  label,
  description,
  error,
  htmlFor,
  children,
}: FormFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}

type TextInputFieldProps = FormFieldProps &
  Omit<ComponentProps<typeof Input>, "children">

/** Text input with label, description, and validation error. */
export function TextInputField({
  label,
  description,
  error,
  id,
  ...inputProps
}: TextInputFieldProps) {
  return (
    <FormField
      label={label}
      description={description}
      error={error}
      htmlFor={id}
    >
      <Input id={id} aria-invalid={Boolean(error)} {...inputProps} />
    </FormField>
  )
}

type TextTextareaFieldProps = FormFieldProps &
  Omit<ComponentProps<typeof Textarea>, "children">

/** Text textarea with label, description, and validation error. */
export function TextTextareaField({
  label,
  description,
  error,
  id,
  ...textareaProps
}: TextTextareaFieldProps) {
  return (
    <FormField
      label={label}
      description={description}
      error={error}
      htmlFor={id}
    >
      <Textarea id={id} aria-invalid={Boolean(error)} {...textareaProps} />
    </FormField>
  )
}
