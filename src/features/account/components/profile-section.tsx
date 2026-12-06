"use client"

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react"
import { UserRoundIcon } from "lucide-react"

import { TextInputField } from "@/components/molecules/form-field"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  saveProfileAvatar,
  saveProfileNames,
} from "@/features/account/lib/account-api"
import type { UserProfile } from "@/features/account/lib/types"
import { formatIranMobileDisplay } from "@/lib/phone"

type ProfileSectionProps = {
  profile: UserProfile
  onProfileChange: (profile: UserProfile) => void
}

const MAX_AVATAR_BYTES = 800_000

/** Edit first/last name and manage avatar. */
export function ProfileSection({
  profile,
  onProfileChange,
}: ProfileSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [firstName, setFirstName] = useState(profile.firstName)
  const [lastName, setLastName] = useState(profile.lastName)
  const [error, setError] = useState<string | undefined>()
  const [success, setSuccess] = useState<string | undefined>()
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setFirstName(profile.firstName)
    setLastName(profile.lastName)
  }, [profile.firstName, profile.lastName])

  const initials =
    `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.trim() ||
    "کاربر"

  function handleSaveNames(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return

    setError(undefined)
    setSuccess(undefined)

    startTransition(async () => {
      try {
        const next = await saveProfileNames({
          mobile: profile.mobile,
          firstName,
          lastName,
        })
        onProfileChange(next)
        setSuccess("اطلاعات پروفایل ذخیره شد.")
      } catch {
        setError("ذخیره اطلاعات ناموفق بود.")
      }
    })
  }

  function handleAvatarPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || isPending) return

    setError(undefined)
    setSuccess(undefined)

    if (!file.type.startsWith("image/")) {
      setError("فقط فایل تصویری مجاز است.")
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setError("حجم تصویر نباید بیشتر از حدود ۸۰۰ کیلوبایت باشد.")
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null
      if (!result) {
        setError("خواندن تصویر ناموفق بود.")
        return
      }

      startTransition(async () => {
        try {
          const next = await saveProfileAvatar({
            mobile: profile.mobile,
            avatarDataUrl: result,
          })
          onProfileChange(next)
          setSuccess("آواتار به‌روزرسانی شد.")
        } catch {
          setError("ذخیره آواتار ناموفق بود.")
        }
      })
    }
    reader.onerror = () => setError("خواندن تصویر ناموفق بود.")
    reader.readAsDataURL(file)
  }

  function handleRemoveAvatar() {
    if (isPending || !profile.avatarDataUrl) return

    setError(undefined)
    setSuccess(undefined)

    startTransition(async () => {
      try {
        const next = await saveProfileAvatar({
          mobile: profile.mobile,
          avatarDataUrl: null,
        })
        onProfileChange(next)
        setSuccess("آواتار حذف شد.")
      } catch {
        setError("حذف آواتار ناموفق بود.")
      }
    })
  }

  return (
    <Card className="shadow-none ring-foreground/10">
      <CardHeader className="gap-2">
        <CardTitle className="text-lg sm:text-xl">پروفایل</CardTitle>
        <CardDescription>
          نام، نام خانوادگی و تصویر پروفایل را مدیریت کنید.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <Avatar className="size-20 ring-1 ring-border sm:size-24">
            {profile.avatarDataUrl ? (
              <AvatarImage src={profile.avatarDataUrl} alt="آواتار کاربر" />
            ) : null}
            <AvatarFallback className="text-base">
              {firstName || lastName ? (
                initials
              ) : (
                <UserRoundIcon className="size-6" />
              )}
            </AvatarFallback>
          </Avatar>

          <div className="flex w-full flex-col gap-2">
            <p className="text-sm text-muted-foreground">
              موبایل:{" "}
              <span dir="ltr" className="inline-block tabular-nums">
                {formatIranMobileDisplay(profile.mobile)}
              </span>
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleAvatarPick}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                className="h-11 w-full sm:w-auto"
                disabled={isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                {profile.avatarDataUrl ? "تغییر آواتار" : "افزودن آواتار"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full sm:w-auto"
                disabled={isPending || !profile.avatarDataUrl}
                onClick={handleRemoveAvatar}
              >
                حذف آواتار
              </Button>
            </div>
          </div>
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSaveNames} noValidate>
          <TextInputField
            id="first-name"
            label="نام"
            autoComplete="given-name"
            value={firstName}
            disabled={isPending}
            onChange={(event) => setFirstName(event.target.value)}
          />
          <TextInputField
            id="last-name"
            label="نام خانوادگی"
            autoComplete="family-name"
            value={lastName}
            disabled={isPending}
            onChange={(event) => setLastName(event.target.value)}
          />
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : null}
          {success ? (
            <p className="text-sm text-muted-foreground" role="status">
              {success}
            </p>
          ) : null}
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full text-base sm:w-auto"
            disabled={isPending}
          >
            {isPending ? "در حال ذخیره..." : "ذخیره اطلاعات"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
