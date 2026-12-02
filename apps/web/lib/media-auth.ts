import jwt from "jsonwebtoken"
import { cookies } from "next/headers"
import { verifyPassword } from "./auth"
import {
  getMediaStaffByEmail,
  getMediaStaffById,
  MediaCrudPermissions,
  MediaStaffPermissions,
} from "./db"

const JWT_SECRET = process.env.JWT_SECRET || "tr3g-innovations-secure-jwt-key-change-in-prod"
export const MEDIA_AUTH_COOKIE_NAME = "tr3g_media"

export interface MediaAuthUser {
  id: string
  name: string
  email: string
  permissions: MediaStaffPermissions
}

export function createMediaSessionToken(user: MediaAuthUser): string {
  return jwt.sign(
    {
      scope: "media",
      id: user.id,
      name: user.name,
      email: user.email,
      permissions: user.permissions,
    },
    JWT_SECRET,
    { expiresIn: "12h" }
  )
}

export function verifyMediaSessionToken(token: string): MediaAuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    if (!decoded || decoded.scope !== "media" || !decoded.id || !decoded.email) return null
    return {
      id: decoded.id,
      name: decoded.name || "",
      email: decoded.email,
      permissions: decoded.permissions || {
        blog: { create: false, read: true, update: false, delete: false },
        gallery: { create: false, read: true, update: false, delete: false },
      },
    }
  } catch {
    return null
  }
}

export async function getCurrentMediaUser(): Promise<MediaAuthUser | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(MEDIA_AUTH_COOKIE_NAME)?.value
    if (!token) return null
    const decoded = verifyMediaSessionToken(token)
    if (!decoded) return null

    // Re-verify against live DB so deactivated accounts or updated permissions take effect immediately
    const staff = await getMediaStaffById(decoded.id)
    if (!staff || !staff.active) return null

    return {
      id: staff.id || staff._id!,
      name: staff.name,
      email: staff.email,
      permissions: staff.permissions,
    }
  } catch {
    return null
  }
}

export async function authenticateMediaStaff(
  email: string,
  name: string,
  passcode?: string
): Promise<{ user: MediaAuthUser | null; error?: string }> {
  const cleanEmail = email.trim().toLowerCase()
  const cleanName = name.trim().toLowerCase()

  if (!cleanEmail) {
    return { user: null, error: "Email address is required." }
  }

  const staff = await getMediaStaffByEmail(cleanEmail)
  if (!staff) {
    return { user: null, error: "Access denied. Only registered Media Staff members can sign in here." }
  }
  if (!staff.active) {
    return { user: null, error: "Your Media Staff account is currently deactivated. Contact an administrator." }
  }

  // If the admin set an explicit password/passcode for this media staff, verify it
  if (staff.password_hash && staff.password_hash.trim().length > 0) {
    if (!passcode || !passcode.trim()) {
      return { user: null, error: "This account requires your assigned access passcode." }
    }
    const ok = await verifyPassword(staff.password_hash, passcode)
    if (!ok) {
      return { user: null, error: "Invalid passcode provided." }
    }
  } else {
    // Passwordless email + registered name verification
    if (!cleanName || staff.name.trim().toLowerCase() !== cleanName) {
      return { user: null, error: "Full name does not match the registered Media Staff record for this email." }
    }
  }

  return {
    user: {
      id: staff.id || staff._id!,
      name: staff.name,
      email: staff.email,
      permissions: staff.permissions,
    },
  }
}

export function hasMediaPermission(
  user: MediaAuthUser | null,
  resource: "blog" | "gallery",
  action: keyof MediaCrudPermissions
): boolean {
  if (!user) return false
  return Boolean(user.permissions?.[resource]?.[action])
}
