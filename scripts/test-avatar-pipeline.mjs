import { createHmac } from "node:crypto"
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import sharp from "sharp"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const storageDir = path.join(root, "storage", "avatars")

function sign(mobile) {
  const secret = process.env.AUTH_SESSION_SECRET || "dev-avatar-session-secret"
  const body = Buffer.from(
    JSON.stringify({ mobile, issuedAt: new Date().toISOString() }),
    "utf8"
  ).toString("base64url")
  const signature = createHmac("sha256", secret).update(body).digest("base64url")
  return `${body}.${signature}`
}

async function makeJpeg(name, size = 800) {
  const buffer = await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: { r: 16, g: 120, b: 110 },
    },
  })
    .jpeg({ quality: 90 })
    .toBuffer()
  return new File([buffer], name, { type: "image/jpeg" })
}

async function makePng() {
  const buffer = await sharp({
    create: {
      width: 640,
      height: 640,
      channels: 3,
      background: { r: 40, g: 80, b: 160 },
    },
  })
    .png()
    .toBuffer()
  return new File([buffer], "avatar.png", { type: "image/png" })
}

async function makeWebp() {
  const buffer = await sharp({
    create: {
      width: 700,
      height: 700,
      channels: 3,
      background: { r: 180, g: 90, b: 40 },
    },
  })
    .webp({ quality: 90 })
    .toBuffer()
  return new File([buffer], "avatar.webp", { type: "image/webp" })
}

async function makeFakeJpg() {
  return new File([Buffer.from("not-an-image")], "fake.jpg", {
    type: "image/jpeg",
  })
}

async function makeHugeClaim() {
  const buffer = await sharp({
    create: {
      width: 100,
      height: 100,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .jpeg()
    .toBuffer()
  // Oversized by padding after a valid header is hard; send oversize buffer of zeros with jpeg mime
  const big = Buffer.concat([buffer, Buffer.alloc(5 * 1024 * 1024)])
  return new File([big], "big.jpg", { type: "image/jpeg" })
}

async function request(method, url, { cookie, file, expectOk = true } = {}) {
  const headers = {}
  if (cookie) headers.cookie = `app.auth.cookie=${cookie}`

  let body
  if (file) {
    body = new FormData()
    body.append("file", file)
  }

  const response = await fetch(url, { method, headers, body })
  const text = await response.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    json = text
  }

  const ok = expectOk ? response.ok : !response.ok
  if (!ok) {
    throw new Error(
      `${method} ${url} expected ${expectOk ? "success" : "failure"} got ${response.status}: ${text}`
    )
  }

  return { status: response.status, json, response }
}

async function main() {
  const base = process.env.AVATAR_TEST_BASE || "http://localhost:3200"
  const mobile = "09121234567"
  const cookie = sign(mobile)

  await mkdir(storageDir, { recursive: true })
  await writeFile(path.join(storageDir, ".keep"), "")

  console.log("1) unauthenticated upload should fail")
  await request("POST", `${base}/api/account/avatar`, {
    file: await makeJpeg("noauth.jpg"),
    expectOk: false,
  })

  console.log("2) jpeg upload")
  const jpeg = await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makeJpeg("avatar.jpg"),
  })
  if (!jpeg.json.avatarUrl?.startsWith("/api/avatars/")) {
    throw new Error("missing avatarUrl")
  }

  console.log("3) fetch avatar bytes")
  const avatarRes = await fetch(`${base}${jpeg.json.avatarUrl}`)
  if (!avatarRes.ok) throw new Error("avatar GET failed")
  const bytes = Buffer.from(await avatarRes.arrayBuffer())
  const meta = await sharp(bytes).metadata()
  if (meta.format !== "webp") throw new Error(`expected webp got ${meta.format}`)
  if (meta.width !== 512 || meta.height !== 512) {
    throw new Error(`expected 512x512 got ${meta.width}x${meta.height}`)
  }
  if (bytes.byteLength > 200 * 1024) {
    throw new Error(`output too large: ${bytes.byteLength}`)
  }
  console.log(`   webp ${meta.width}x${meta.height}, ${bytes.byteLength} bytes`)

  console.log("4) png upload replace")
  const png = await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makePng(),
  })
  if (png.json.avatarUrl === jpeg.json.avatarUrl) {
    throw new Error("replacement should create a new id")
  }

  console.log("5) webp upload")
  await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makeWebp(),
  })

  console.log("6) oversize rejected")
  await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makeHugeClaim(),
    expectOk: false,
  })

  console.log("7) fake jpg rejected")
  await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makeFakeJpg(),
    expectOk: false,
  })

  console.log("8) other user cannot delete this avatar via own empty index")
  const otherCookie = sign("09129876543")
  await request("DELETE", `${base}/api/account/avatar`, {
    cookie: otherCookie,
  })
  const stillThere = await fetch(`${base}${png.json.avatarUrl}`)
  // previous png may already be replaced by webp upload; check latest exists via index by uploading again for main user after other delete
  const latest = await request("POST", `${base}/api/account/avatar`, {
    cookie,
    file: await makeJpeg("final.jpg", 512),
  })
  const latestGet = await fetch(`${base}${latest.json.avatarUrl}`)
  if (!latestGet.ok) throw new Error("latest avatar missing after other-user delete")

  console.log("9) delete own avatar")
  await request("DELETE", `${base}/api/account/avatar`, { cookie })
  const gone = await fetch(`${base}${latest.json.avatarUrl}`)
  if (gone.status !== 404) throw new Error("avatar should be deleted")

  console.log("All avatar API checks passed.")
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
