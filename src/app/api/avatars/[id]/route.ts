import { readFile, stat } from "node:fs/promises"

import { NextResponse } from "next/server"

import { resolveAvatarPath } from "@/lib/avatar/storage"

type RouteContext = {
  params: Promise<{ id: string }>
}

/** Serve a processed avatar WebP by id. */
export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params

  try {
    const filePath = resolveAvatarPath(id)
    await stat(filePath)
    const buffer = await readFile(filePath)

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(buffer.byteLength),
      },
    })
  } catch {
    return NextResponse.json({ error: "آواتار یافت نشد." }, { status: 404 })
  }
}
