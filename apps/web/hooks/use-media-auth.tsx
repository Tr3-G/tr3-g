"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"

export interface MediaCrudPermissions {
  create: boolean
  read: boolean
  update: boolean
  delete: boolean
}

export interface MediaUser {
  id: string
  name: string
  email: string
  permissions: {
    blog: MediaCrudPermissions
    gallery: MediaCrudPermissions
  }
}

interface MediaAuthContextType {
  user: MediaUser | null
  loading: boolean
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  canBlogCreate: boolean
  canBlogRead: boolean
  canBlogUpdate: boolean
  canBlogDelete: boolean
  canGalleryCreate: boolean
  canGalleryRead: boolean
  canGalleryUpdate: boolean
  canGalleryDelete: boolean
}

const MediaAuthContext = React.createContext<MediaAuthContextType>({
  user: null,
  loading: true,
  logout: async () => {},
  refreshUser: async () => {},
  canBlogCreate: false,
  canBlogRead: false,
  canBlogUpdate: false,
  canBlogDelete: false,
  canGalleryCreate: false,
  canGalleryRead: false,
  canGalleryUpdate: false,
  canGalleryDelete: false,
})

export function MediaAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<MediaUser | null>(null)
  const [loading, setLoading] = React.useState(true)
  const router = useRouter()
  const pathname = usePathname()

  const refreshUser = React.useCallback(async () => {
    try {
      const res = await fetch("/api/media/me", { cache: "no-store" })
      if (res.ok) {
        const data = await res.json()
        setUser(data.user)
      } else {
        setUser(null)
        if (pathname !== "/media/login") {
          router.push("/media/login")
        }
      }
    } catch {
      setUser(null)
      if (pathname !== "/media/login") {
        router.push("/media/login")
      }
    } finally {
      setLoading(false)
    }
  }, [pathname, router])

  React.useEffect(() => {
    if (pathname === "/media/login") {
      setLoading(false)
      return
    }
    refreshUser()
  }, [pathname, refreshUser])

  const logout = async () => {
    try {
      await fetch("/api/media/logout", { method: "POST" })
    } finally {
      setUser(null)
      router.push("/media/login")
    }
  }

  return (
    <MediaAuthContext.Provider
      value={{
        user,
        loading,
        logout,
        refreshUser,
        canBlogCreate: Boolean(user?.permissions?.blog?.create),
        canBlogRead: Boolean(user?.permissions?.blog?.read),
        canBlogUpdate: Boolean(user?.permissions?.blog?.update),
        canBlogDelete: Boolean(user?.permissions?.blog?.delete),
        canGalleryCreate: Boolean(user?.permissions?.gallery?.create),
        canGalleryRead: Boolean(user?.permissions?.gallery?.read),
        canGalleryUpdate: Boolean(user?.permissions?.gallery?.update),
        canGalleryDelete: Boolean(user?.permissions?.gallery?.delete),
      }}
    >
      {children}
    </MediaAuthContext.Provider>
  )
}

export function useMediaAuth() {
  return React.useContext(MediaAuthContext)
}
