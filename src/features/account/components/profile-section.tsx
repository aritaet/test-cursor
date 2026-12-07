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
import "react-easy-crop/react-easy-crop.css"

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
import { AvatarCropDialog } from "@/features/account/components/avatar-crop-dialog"
import {
  AVATAR_FILE_ACCEPT,
  validateSelectedAvatarFile,
} from "@/features/account/lib/avatar/accept-file"
import { ensureDisplayableImage } from "@/features/account/lib/avatar/heic"
import {
  optimizeCroppedAvatar,
  type CropAreaPixels,
} from "@/features/account/lib/avatar/optimize"
import {
  removeProfileAvatar,
  saveProfileNames,
  uploadProfileAvatar,
} from "@/features/account/lib/account-api"
import type { UserProfile } from "@/features/account/lib/types"
import { formatIranMobileDisplay } from "@/lib/phone"

type ProfileSectionProps = {
  profile: UserProfile
  onProfileChange: (profile: UserProfile) => void
}

/** Edit first/last name and manage avatar upload/crop. */
export function ProfileSection({
  profile,
  onProfileChange,
}: ProfileSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewUrlRef = useRef<string | null>(null)
  const [firstName, setFirstName] = useState(profile.firstName)
  const [lastName, setLastName] = useState(profile.lastName)
  const [error, setError] = useState<string | undefined>()
  const [success, setSuccess] = useState<string | undefined>()
  const [cropOpen, setCropOpen] = useState(false)
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [isPreparing, setIsPreparing] = useState(false)

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
    }
  }, [])

  const busy = isPending || isPreparing
  const initials =
    `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.trim() ||
    "کاربر"

  function clearPreview() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setPreviewSrc(null)
    setCropOpen(false)
  }

  function handleSaveNames(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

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

  async function openCropForFile(file: File) {
    const validationError = validateSelectedAvatarFile(file)
    if (validationError) {
      setError(validationError)
      return
    }

    setIsPreparing(true)
    setError(undefined)
    setSuccess(undefined)

    try {
      const displayable = await ensureDisplayableImage(file)
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current)
      }
      const objectUrl = URL.createObjectURL(displayable)
      previewUrlRef.current = objectUrl
      setPreviewSrc(objectUrl)
      setCropOpen(true)
    } catch {
      setError("آماده‌سازی تصویر برای برش ناموفق بود.")
      clearPreview()
    } finally {
      setIsPreparing(false)
    }
  }

  function handleAvatarPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file || busy) return
    void openCropForFile(file)
  }

  function handleCropConfirm(crop: CropAreaPixels) {
    if (!previewSrc || busy) return

    setError(undefined)
    setSuccess(undefined)

    startTransition(async () => {
      try {
        const optimized = await optimizeCroppedAvatar({
          imageSrc: previewSrc,
          crop,
        })
        const next = await uploadProfileAvatar({
          mobile: profile.mobile,
          file: optimized,
        })
        onProfileChange(next)
        clearPreview()
        setSuccess("آواتار به‌روزرسانی شد.")
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "ذخیره آواتار ناموفق بود."
        )
      }
    })
  }

  function handleRemoveAvatar() {
    if (busy || !profile.avatarUrl) return

    setError(undefined)
    setSuccess(undefined)

    startTransition(async () => {
      try {
        const next = await removeProfileAvatar({
          mobile: profile.mobile,
        })
        onProfileChange(next)
        setSuccess("آواتار حذف شد.")
      } catch (err) {
        setError(err instanceof Error ? err.message : "حذف آواتار ناموفق بود.")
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
            {profile.avatarUrl ? (
              <AvatarImage src={profile.avatarUrl} alt="آواتار کاربر" />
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
              accept={AVATAR_FILE_ACCEPT}
              className="sr-only"
              disabled={busy}
              onChange={handleAvatarPick}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                className="h-11 w-full sm:w-auto"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                {isPreparing
                  ? "در حال آماده‌سازی..."
                  : profile.avatarUrl
                    ? "تغییر آواتار"
                    : "افزودن آواتار"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full sm:w-auto"
                disabled={busy || !profile.avatarUrl}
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
            disabled={busy}
            onChange={(event) => setFirstName(event.target.value)}
          />
          <TextInputField
            id="last-name"
            label="نام خانوادگی"
            autoComplete="family-name"
            value={lastName}
            disabled={busy}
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
            disabled={busy}
          >
            {isPending ? "در حال ذخیره..." : "ذخیره اطلاعات"}
          </Button>
        </form>
      </CardContent>

      <AvatarCropDialog
        open={cropOpen}
        imageSrc={previewSrc}
        busy={isPending}
        onOpenChange={setCropOpen}
        onCancel={clearPreview}
        onConfirm={handleCropConfirm}
        onPickAnother={() => {
          clearPreview()
          fileInputRef.current?.click()
        }}
      />
    </Card>
  )
}
