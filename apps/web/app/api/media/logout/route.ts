import { NextResponse } from "next/server"
import { MEDIA_AUTH_COOKIE_NAME } from "@/lib/media-auth"

export async function POST() {
  const response = NextResponse.json({ success: true })
  response.cookies.set(MEDIA_AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
  return response
}
