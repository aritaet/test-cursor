import { randomUUID } from "node:crypto"
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises"
import path from "node:path"

import { AVATAR_STORAGE_DIR } from "@/lib/avatar/constants"

type AvatarIndex = Record<string, string>

/** Absolute directory for avatar binaries. */
export function getAvatarStorageRoot() {
  return path.join(process.cwd(), AVATAR_STORAGE_DIR)
}

function getIndexPath() {
  return path.join(getAvatarStorageRoot(), "index.json")
}

/** Build public API URL for a stored avatar id. */
export function buildAvatarUrl(id: string) {
  return `/api/avatars/${id}`
}

/** Extract avatar id from a stored avatar URL. */
export function extractAvatarId(avatarUrl: string | null | undefined) {
  if (!avatarUrl) return null
  const match = avatarUrl.match(/\/api\/avatars\/([a-f0-9-]{36})$/i)
  return match?.[1] ?? null
}

/** Resolve a safe absolute path for an avatar id. */
export function resolveAvatarPath(id: string) {
  if (!/^[a-f0-9-]{36}$/i.test(id)) {
    throw new Error("شناسه آواتار نامعتبر است.")
  }

  const root = getAvatarStorageRoot()
  const filePath = path.join(root, `${id}.webp`)
  const resolved = path.resolve(filePath)
  const rootResolved = path.resolve(root)

  if (
    resolved !== rootResolved &&
    !resolved.startsWith(rootResolved + path.sep)
  ) {
    throw new Error("مسیر فایل نامعتبر است.")
  }

  return resolved
}

async function readIndex(): Promise<AvatarIndex> {
  try {
    const raw = await readFile(getIndexPath(), "utf8")
    const parsed = JSON.parse(raw) as AvatarIndex
    return parsed && typeof parsed === "object" ? parsed : {}
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : ""
    if (code === "ENOENT") return {}
    throw error
  }
}

async function writeIndex(index: AvatarIndex) {
  await mkdir(getAvatarStorageRoot(), { recursive: true })
  await writeFile(getIndexPath(), JSON.stringify(index, null, 2), "utf8")
}

/** Delete avatar file by id; ignore missing files. */
export async function deleteAvatarFile(id: string | null | undefined) {
  if (!id) return
  try {
    await unlink(resolveAvatarPath(id))
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : ""
    if (code !== "ENOENT") {
      throw error
    }
  }
}

/** Persist processed avatar and replace previous file for the same user. */
export async function saveAvatarForUser(options: {
  mobile: string
  buffer: Buffer
}): Promise<{ id: string; avatarUrl: string }> {
  const id = randomUUID()
  const absolutePath = resolveAvatarPath(id)
  await mkdir(getAvatarStorageRoot(), { recursive: true })
  await writeFile(absolutePath, options.buffer)

  const index = await readIndex()
  const previousId = index[options.mobile]
  index[options.mobile] = id
  await writeIndex(index)

  if (previousId && previousId !== id) {
    await deleteAvatarFile(previousId)
  }

  return {
    id,
    avatarUrl: buildAvatarUrl(id),
  }
}

/** Remove the authenticated user's avatar file and index entry. */
export async function removeAvatarForUser(mobile: string): Promise<void> {
  const index = await readIndex()
  const previousId = index[mobile]
  if (!previousId) return

  delete index[mobile]
  await writeIndex(index)
  await deleteAvatarFile(previousId)
}

/** Look up stored avatar id for a mobile number. */
export async function getAvatarIdForUser(mobile: string) {
  const index = await readIndex()
  return index[mobile] ?? null
}
