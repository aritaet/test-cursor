import type { Metadata, Viewport } from "next"
import { Geist_Mono, Vazirmatn } from "next/font/google"

import { AppProviders } from "@/components/providers/app-providers"

import "./globals.css"

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-sans",
  display: "swap",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3200"
  ),
  title: {
    default: "Frontend Starter",
    template: "%s | Frontend Starter",
  },
  description: "پایه فرانت‌اند فارسی‌محور با shadcn/ui، RTL و Atomic Design",
  applicationName: "Frontend Starter",
  openGraph: {
    siteName: "Frontend Starter",
    locale: "fa_IR",
    type: "website",
  },
  twitter: {
    card: "summary",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <AppProviders direction="rtl">{children}</AppProviders>
      </body>
    </html>
  )
}
